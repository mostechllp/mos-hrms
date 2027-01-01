import React, { useEffect, useState, useRef, Fragment } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";
import {
  punchIn,
  punchOut,
  pendingPunchOut,
  fetchDashboardData,
  startBreak,
  endBreak,
  fetchEmployeeBreaks,
  fetchPunchStatus,
  setPunchStatus,
} from "../store/slices/attendanceSlice";
import {
  parseAttendanceTime,
  formatTimeInTimezone,
  formatDateInTimezone,
  getTodayInTimezone,
  getDatePartInTimezone,
  getStoredWorkTimezone,
} from "../utils/timezone";
import { PunchOutModal } from "../components/modals/PunchOutModal";
import PendingPunchOutModal from "../components/attendance/PendingPunchoutModal";
import { useAppTheme } from "../../context/ThemeContext";
import {
  fetchMyTasks,
  updateTaskStatus as updateEmployeeTaskStatus,
} from "../store/slices/taskSlice";
import LocationModal from "../components/modals/LocationModal";
import MapView from "../components/common/MapView";
import { fetchWorkingHours } from "../../admin/store/slices/settingsSlice";
import LeavesByDepartment from "../components/attendance/LeavesByDepartment";
import UpcomingReminders from "../../admin/components/dashboard/UpcomingReminders";
import DailyQuote, { getDailyQuote } from "../components/common/DailyQuote";

// Status tab mapping - assigned goes to its own tab now
const STATUS_TAB_MAP = {
  assigned: "assigned",
  pending: "in_progress",
  in_progress: "in_progress",
  completed: "completed",
  done: "completed",
  on_hold: "on_hold",
};

// Register ChartJS components for line chart
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

const safeInt = (value) => {
  const n = parseInt(value, 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
};

// Safari-safe date parser: handles "YYYY-MM-DD HH:mm:ss" and "01:21 PM"
const parseBreakDate = (value) => {
  if (!value) return null;
  let d = new Date(value);
  if (!isNaN(d.getTime())) return d;

  if (typeof value === "string") {
    d = new Date(value.replace(" ", "T"));
    if (!isNaN(d.getTime())) return d;

    const match = value.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (match) {
      let hours = parseInt(match[1], 10);
      const minutes = parseInt(match[2], 10);
      const ampm = match[3].toUpperCase();
      if (ampm === "PM" && hours !== 12) hours += 12;
      if (ampm === "AM" && hours === 12) hours = 0;
      const today = new Date();
      today.setHours(hours, minutes, 0, 0);
      return today;
    }
  }
  return null;
};

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const {
    dashboardData,
    loading,
    employeeBreaks,
    punchStatus,
    punchStatusLoading,
  } = useSelector((state) => state.EmpAttendance);
  const { primaryColor, primaryDark } = useAppTheme();

  // Working hours from settings (for dynamic overtime calculation)
  const { workingHours: workingHoursData } = useSelector(
    (state) => state.settings || {},
  );

  const [activeTaskTab, setActiveTaskTab] = useState("today_assigned_tasks");

  // Location related states
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [punchType, setPunchType] = useState("punch-in");
  const [punchOutData, setPunchOutData] = useState(null);
  const [showPendingModal, setShowPendingModal] = useState(false);
  const [pendingPunchDate, setPendingPunchDate] = useState("");
  const [pendingLocationData, setPendingLocationData] = useState(null);
  const [pendingPunchSubmitting, setPendingPunchSubmitting] = useState(false);
  const [pendingPunchError, setPendingPunchError] = useState("");
  const [showLocationHistory, setShowLocationHistory] = useState(false);
  const [selectedMapLocation, setSelectedMapLocation] = useState(null);

  // Helper function to adjust color brightness
  const adjustColor = (color, percent) => {
    let r, g, b;
    if (color && color.startsWith("#")) {
      r = parseInt(color.slice(1, 3), 16);
      g = parseInt(color.slice(3, 5), 16);
      b = parseInt(color.slice(5, 7), 16);
    } else {
      return color || "#2ecc71";
    }

    r = Math.max(0, Math.min(255, r + (r * percent) / 100));
    g = Math.max(0, Math.min(255, g + (g * percent) / 100));
    b = Math.max(0, Math.min(255, b + (b * percent) / 100));

    return `#${Math.round(r).toString(16).padStart(2, "0")}${Math.round(g).toString(16).padStart(2, "0")}${Math.round(b).toString(16).padStart(2, "0")}`;
  };

  // Create gradient based on primary color
  const gradientStyle = {
    background: `linear-gradient(135deg, ${primaryColor || "#2ecc71"}, ${primaryDark || adjustColor(primaryColor || "#2ecc71", -20)})`,
  };

  // Use dashboard data as source of truth (not Redux isPunchedIn)
  const todayAttendance = dashboardData?.today_attendance || {};
  // Timezone the shift is running in: what the server says, otherwise the
  // timezone of the last punch location. Never the device's own timezone.
  const workTimezone =
    todayAttendance.timezone ||
    dashboardData?.timezone ||
    getStoredWorkTimezone() ||
    null;

  // Leave applied for today: employee is on leave, so punch-in is blocked
  const hasLeaveToday =
    punchStatus?.has_leave_today === true ||
    dashboardData?.has_leave_today === true ||
    todayAttendance?.has_leave_today === true;

  // Active timezone for evaluations
  const activeTz =
    workTimezone ||
    getStoredWorkTimezone() ||
    Intl.DateTimeFormat().resolvedOptions().timeZone ||
    "Asia/Dubai";

  const rawPunchIn =
    punchStatus?.raw_punch_in || todayAttendance?.raw_punch_in || null;

  // Fix: Only consider punched in if not punched out and status or todayAttendance says punched in
  const isActuallyPunchedIn =
    todayAttendance.punched_in === true &&
    (todayAttendance.punched_out !== true ||
      todayAttendance.punch_out_time === "--");

  // Late-approval workflow removed: the timer should always run while punched in.
  const showTimer = isActuallyPunchedIn || hasLeaveToday;

  const punchInTimeFromApi =
    punchStatus?.punch_in_time || todayAttendance.punch_in_time;

  const [currentTime, setCurrentTime] = useState("");
  const [currentDate, setCurrentDate] = useState("");
  const [showPunchOutModal, setShowPunchOutModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tick, setTick] = useState(0);
  const [currentDuration, setCurrentDuration] = useState("00h 00m 00s");
  const [isOnBreak, setIsOnBreak] = useState(
    localStorage.getItem("attendance-on-break") === "true",
  );
  const [breakStartTime, setBreakStartTime] = useState(
    localStorage.getItem("attendance-break-start-time"),
  );
  const [totalBreakMs, setTotalBreakMs] = useState(
    safeInt(localStorage.getItem("attendance-total-break-ms")),
  );
  const [numberOfBreaks, setNumberOfBreaks] = useState(
    safeInt(localStorage.getItem("attendance-breaks-count")),
  );
  const [breakHistory, setBreakHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("attendance-break-history")) || [];
    } catch (e) {
      return [];
    }
  });
  const [activeActivityTab, setActiveActivityTab] = useState("attendance");
  const [activeBreakTab, setActiveBreakTab] = useState("today");
  const [expandedBreakDates, setExpandedBreakDates] = useState([]);
  const [breakToggling, setBreakToggling] = useState(false);
  const chartRef = useRef(null);

  const toggleExpandedDate = (dateStr) => {
    setExpandedBreakDates((prev) =>
      prev.includes(dateStr)
        ? prev.filter((d) => d !== dateStr)
        : [...prev, dateStr],
    );
  };

  const formatTo12Hour = (timeString) => {
    if (!timeString) return "";

    try {
      if (
        timeString.includes("T") &&
        (timeString.includes("Z") || timeString.includes("+"))
      ) {
        const dateObj = new Date(timeString);
        if (isNaN(dateObj.getTime())) return timeString;

        return formatTimeInTimezone(dateObj, workTimezone, {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        });
      }

      if (timeString.includes(":")) {
        if (/am|pm/i.test(timeString)) {
          return timeString.trim();
        }
        const parts = timeString.split(":");
        const hours = parseInt(parts[0], 10);
        const minutes = parts[1];
        const ampm = hours >= 12 ? "PM" : "AM";
        const hours12 = hours % 12 || 12;
        return `${hours12}:${minutes} ${ampm}`;
      }

      return timeString;
    } catch (e) {
      console.error("Error formatting time:", e);
      return timeString;
    }
  };

  const formatBreakDisplayTime = (isoTime, fallbackStr) => {
    if (
      isoTime &&
      typeof isoTime === "string" &&
      (isoTime.includes("T") || isoTime.endsWith("Z"))
    ) {
      const formatted = formatTimeInTimezone(isoTime, workTimezone, {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
      if (formatted) return formatted;
    }
    return formatTo12Hour(fallbackStr);
  };

  // Show toast notification
  const showToastMessage = (message, type = "success", duration = 3000) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), duration);
  };

  // Fetch dashboard data on component mount
  useEffect(() => {
    dispatch(fetchDashboardData());
    dispatch(fetchPunchStatus());
    dispatch(fetchEmployeeBreaks());
    dispatch(fetchWorkingHours());
  }, [dispatch]);

  // Sync break state from server (source of truth across devices)
  useEffect(() => {
    const breaks = employeeBreaks?.breaks || [];
    const todayStr = getTodayInTimezone(workTimezone);

    const openBreak = breaks.find((b) => {
      if (!b) return false;
      if (b.is_ongoing !== undefined) {
        if (!b.is_ongoing) return false;
      } else if (b.end_time !== null && b.end_time !== "") {
        return false;
      }

      if (b.date) {
        return b.date === todayStr;
      }

      return (
        getDatePartInTimezone(b.created_at || b.start_time, workTimezone) ===
        todayStr
      );
    });

    if (openBreak) {
      setIsOnBreak(true);
      const serverStart = openBreak.created_at || openBreak.start_time;
      setBreakStartTime((prev) => {
        if (prev && prev.includes("T")) return prev;
        localStorage.setItem("attendance-break-start-time", serverStart);
        return serverStart;
      });
      localStorage.setItem("attendance-on-break", "true");
    } else {
      setIsOnBreak(false);
      setBreakStartTime(null);
      localStorage.setItem("attendance-on-break", "false");
      localStorage.removeItem("attendance-break-start-time");
    }
  }, [employeeBreaks, workTimezone]);

  // Poll + refresh breaks whenever the tab regains focus (cross-device sync)
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") {
        dispatch(fetchEmployeeBreaks());
      }
    };

    const interval = setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [dispatch]);

  // Update date and time
  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      setCurrentTime(
        formatTimeInTimezone(now, workTimezone, {
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
      setCurrentDate(formatDateInTimezone(now, workTimezone));
      setTick((prev) => prev + 1);
    };
    updateDateTime();
    const interval = setInterval(updateDateTime, 1000);
    return () => clearInterval(interval);
  }, [workTimezone]);

  // Handle location confirmation
  const handleLocationConfirm = async (locationData) => {
    setShowLocationModal(false);
    setIsSubmitting(true);

    if (punchType === "punch-in") {
      const result = await dispatch(punchIn({ location: locationData }));
      setIsSubmitting(false);

      if (punchIn.fulfilled.match(result)) {
        const isLatePending =
          result.payload?.approval_status === "pending" ||
          result.payload?.is_late === true;

        showToastMessage(
          result.payload?.message ||
            "Punched in successfully with location verification!",
          isLatePending ? "warning" : "success",
          6000,
        );
        await Promise.all([
          dispatch(fetchDashboardData()),
          dispatch(fetchPunchStatus()),
        ]);
      } else {
        const payload = result.payload;
        const errorMsg =
          typeof payload === "string"
            ? payload
            : payload?.message || "Punch in failed";
        const lowerMsg = errorMsg.toLowerCase();

        if (
          payload?.isPendingPunchOut ||
          lowerMsg.includes("pending punch") ||
          lowerMsg.includes("forgot to punch out") ||
          lowerMsg.includes("previous day")
        ) {
          const dateMatch = errorMsg.match(/\d{4}-\d{2}-\d{2}/);
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const fallbackDate = yesterday.toISOString().split("T")[0];
          setPendingPunchDate(
            payload?.pending_date || dateMatch?.[0] || fallbackDate,
          );
          setPendingLocationData(locationData);
          setPendingPunchError("");
          setShowPendingModal(true);
        } else {
          showToastMessage(errorMsg, "error", 6000);
        }
      }
    } else if (punchOutData) {
      const result = await dispatch(
        punchOut({
          ...punchOutData,
          location: locationData,
        }),
      );
      setIsSubmitting(false);

      if (punchOut.fulfilled.match(result)) {
        showToastMessage("Punched out successfully!", "success");
        setShowPunchOutModal(false);
        setPunchOutData(null);

        setIsOnBreak(false);
        setTotalBreakMs(0);
        setNumberOfBreaks(0);
        setBreakHistory([]);
        localStorage.removeItem("attendance-on-break");
        localStorage.removeItem("attendance-break-start-time");
        localStorage.removeItem("attendance-total-break-ms");
        localStorage.removeItem("attendance-breaks-count");
        localStorage.removeItem("attendance-break-history");

        await dispatch(fetchDashboardData());

        showToastMessage(
          "Task report has been saved! You can view it in Task Reports section.",
          "success",
        );
      } else {
        showToastMessage(result.payload || "Punch out failed", "error");
      }
    }
  };

  // Handle Pending Punch Out (previous day)
  const handlePendingPunchOut = async (data) => {
    setPendingPunchSubmitting(true);
    setPendingPunchError("");

    const result = await dispatch(
      pendingPunchOut({
        tasks_completed: data.tasks_completed,
        plan_tomorrow: data.plan_tomorrow,
        pending_works: data.pending_works || "",
        punch_out_time: data.punch_out_time,
        date: pendingPunchDate,
        location: pendingLocationData,
      }),
    );

    setPendingPunchSubmitting(false);

    if (pendingPunchOut.fulfilled.match(result)) {
      showToastMessage(
        `Successfully punched out for ${pendingPunchDate}! You can now punch in today.`,
        "success",
      );
      setShowPendingModal(false);

      setIsOnBreak(false);
      setTotalBreakMs(0);
      setNumberOfBreaks(0);
      setBreakHistory([]);
      localStorage.removeItem("attendance-on-break");
      localStorage.removeItem("attendance-break-start-time");
      localStorage.removeItem("attendance-total-break-ms");
      localStorage.removeItem("attendance-breaks-count");
      localStorage.removeItem("attendance-break-history");

      await Promise.all([
        dispatch(fetchDashboardData()),
        dispatch(fetchPunchStatus()),
      ]);

      setTimeout(() => {
        showToastMessage("You can now punch in for today", "success");
      }, 1000);
    } else {
      const msg = result.payload || "Failed to complete pending punch out";
      setPendingPunchError(msg);
      showToastMessage(msg, "error");
    }
  };

  // Handle Punch In/Out
  const handlePunch = async () => {
    if (!isActuallyPunchedIn) {
      if (hasLeaveToday) {
        showToastMessage(
          "You have applied for leave today. Punch-in is not permitted.",
          "info",
        );
        return;
      }
      setPunchType("punch-in");
      setShowLocationModal(true);
    } else {
      setPunchType("punch-out");
      setShowPunchOutModal(true);
    }
  };

  const getStatusColor = (status) => {
    if (!status) return "text-gray-600";
    const statusMap = {
      assigned: "text-purple-600",
      pending: "text-gray-600",
      in_progress: "text-blue-600",
      completed: "text-green-600",
      done: "text-green-600",
      on_hold: "text-amber-600",
    };
    return statusMap[status] || "text-gray-600";
  };

  const getStatusLabel = (status) => {
    if (!status) return "Pending";
    const labelMap = {
      assigned: "Assigned",
      pending: "Pending",
      in_progress: "In Progress",
      completed: "Completed",
      done: "Completed",
      on_hold: "On Hold",
    };
    return labelMap[status] || status;
  };

  const handleBreakToggle = async () => {
    if (breakToggling) return;
    setBreakToggling(true);

    try {
      if (!isOnBreak) {
        const clientStartTime = new Date().toISOString();
        const resultAction = await dispatch(startBreak());

        if (startBreak.fulfilled.match(resultAction)) {
          setIsOnBreak(true);
          setBreakStartTime(clientStartTime);
          setNumberOfBreaks((prev) => {
            const newCount = prev + 1;
            localStorage.setItem(
              "attendance-breaks-count",
              newCount.toString(),
            );
            return newCount;
          });
          localStorage.setItem("attendance-on-break", "true");
          localStorage.setItem("attendance-break-start-time", clientStartTime);
          showToastMessage("Break Started", "success");
          dispatch(fetchEmployeeBreaks());
        } else {
          const msg = resultAction.payload || "";
          const alreadyOnBreak =
            typeof msg === "string" &&
            (msg.toLowerCase().includes("already") ||
              msg.toLowerCase().includes("active break") ||
              msg.toLowerCase().includes("in progress"));

          if (alreadyOnBreak) {
            await dispatch(fetchEmployeeBreaks());
            showToastMessage(
              "You are already on break — synced from server",
              "info",
            );
          } else {
            showToastMessage(msg || "Failed to start break", "error");
          }
        }
      } else {
        const clientEndTime = new Date();
        const resultAction = await dispatch(endBreak());

        if (endBreak.fulfilled.match(resultAction)) {
          const breakStart =
            parseBreakDate(breakStartTime, workTimezone) || clientEndTime;
          const diff =
            clientEndTime > breakStart ? clientEndTime - breakStart : 0;
          const newTotal =
            (Number.isFinite(totalBreakMs) ? totalBreakMs : 0) + diff;

          const newHistory = [
            ...breakHistory,
            {
              start: breakStartTime,
              end: clientEndTime.toISOString(),
              durationMs: diff,
            },
          ];

          setBreakHistory(newHistory);
          localStorage.setItem(
            "attendance-break-history",
            JSON.stringify(newHistory),
          );

          setIsOnBreak(false);
          setBreakStartTime(null);
          setTotalBreakMs(newTotal);
          localStorage.setItem("attendance-on-break", "false");
          localStorage.setItem(
            "attendance-total-break-ms",
            newTotal.toString(),
          );
          localStorage.removeItem("attendance-break-start-time");
          showToastMessage("Work Resumed", "success");

          dispatch(fetchEmployeeBreaks());
        } else {
          const msg = resultAction.payload || "";
          const noActiveBreak =
            typeof msg === "string" &&
            (msg.toLowerCase().includes("no active") ||
              msg.toLowerCase().includes("not on break"));

          if (noActiveBreak) {
            await dispatch(fetchEmployeeBreaks());
            showToastMessage("No active break — synced from server", "info");
          } else {
            showToastMessage(msg || "Failed to end break", "error");
          }
        }
      }
    } catch (err) {
      showToastMessage("Error toggling break", "error");
    } finally {
      setBreakToggling(false);
    }
  };

  const handlePunchOutSubmit = async (data) => {
    setPunchOutData(data);
    setShowPunchOutModal(false);
    setShowLocationModal(true);
  };

  const parsePunchTime = (time) => parseAttendanceTime(time, workTimezone);

  const formatPunchTime = (time) => {
    if (typeof time === "string" && time.match(/\d{1,2}:\d{2}\s*(AM|PM)/i)) {
      return time;
    }

    const date = parsePunchTime(time);
    if (!date || isNaN(date.getTime())) return time || "—";
    return formatTimeInTimezone(date, workTimezone, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const normalizeLocation = (locationData) => {
    if (!locationData) return null;

    if (locationData.latitude && locationData.longitude) {
      return {
        latitude: parseFloat(locationData.latitude),
        longitude: parseFloat(locationData.longitude),
        address:
          locationData.address ||
          `${locationData.latitude}, ${locationData.longitude}`,
      };
    }

    if (locationData.punch_in_latitude || locationData.latitude) {
      return {
        latitude: parseFloat(
          locationData.punch_in_latitude || locationData.latitude,
        ),
        longitude: parseFloat(
          locationData.punch_in_longitude || locationData.longitude,
        ),
        address:
          locationData.punch_in_address ||
          locationData.address ||
          "Location recorded",
      };
    }

    return null;
  };

  const renderLocationInfo = () => {
    const punchInLocation = normalizeLocation(
      todayAttendance.punch_in_location,
    );
    const punchOutLocation = normalizeLocation(
      todayAttendance.punch_out_location,
    );

    if (!punchInLocation && !punchOutLocation) return null;

    const handleShowMap = (location) => {
      setSelectedMapLocation(location);
      setShowLocationHistory(true);
    };

    return (
      <div className="location-info bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 mb-7">
        <h3 className="text-base font-semibold text-[var(--text)] mb-3 flex items-center gap-2">
          <i className="fas fa-map-marker-alt text-green-500"></i>
          Today's Punch Locations
        </h3>

        {punchInLocation && (
          <div className="mb-3 pb-3 border-b border-[var(--border)]">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <p className="text-sm font-semibold text-green-500">
                  <i className="fas fa-sign-in-alt mr-1"></i> Punch In Location:
                </p>
                <p className="text-sm text-[var(--text)] mt-1">
                  {punchInLocation.address ||
                    `${punchInLocation.latitude}, ${punchInLocation.longitude}`}
                </p>
              </div>
              <button
                onClick={() => handleShowMap(punchInLocation)}
                className="text-xs bg-green-500/10 text-green-500 px-3 py-1 rounded-lg hover:bg-green-500/20 transition-colors"
              >
                <i className="fas fa-map mr-1"></i> View Map
              </button>
            </div>
          </div>
        )}

        {punchOutLocation && punchOutLocation.latitude && (
          <div>
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <p className="text-sm font-semibold text-red-500">
                  <i className="fas fa-sign-out-alt mr-1"></i> Punch Out
                  Location:
                </p>
                <p className="text-sm text-[var(--text)] mt-1">
                  {punchOutLocation.address ||
                    `${punchOutLocation.latitude}, ${punchOutLocation.longitude}`}
                </p>
              </div>
              <button
                onClick={() => handleShowMap(punchOutLocation)}
                className="text-xs bg-red-500/10 text-red-500 px-3 py-1 rounded-lg hover:bg-red-500/20 transition-colors"
              >
                <i className="fas fa-map mr-1"></i> View Map
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderMapModal = () => {
    if (!showLocationHistory || !selectedMapLocation) return null;

    return (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
        <div className="bg-[var(--surface)] rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
          <div className="flex justify-between items-center p-4 border-b border-[var(--border)]">
            <h3 className="text-lg font-semibold">
              <i className="fas fa-map-marker-alt text-green-500 mr-2"></i>
              Location Map
            </h3>
            <button
              onClick={() => {
                setShowLocationHistory(false);
                setSelectedMapLocation(null);
              }}
              className="text-[var(--muted)] hover:text-[var(--text)] transition-colors"
            >
              <i className="fas fa-times text-xl"></i>
            </button>
          </div>
          <div className="p-4">
            <p className="text-sm text-[var(--text)] mb-3">
              {selectedMapLocation.address ||
                `${selectedMapLocation.latitude}, ${selectedMapLocation.longitude}`}
            </p>
            <MapView
              latitude={parseFloat(selectedMapLocation.latitude)}
              longitude={parseFloat(selectedMapLocation.longitude)}
              address={selectedMapLocation.address}
            />
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => {
                  setShowLocationHistory(false);
                  setSelectedMapLocation(null);
                }}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const handleTaskStatusUpdate = async (taskId, newStatus) => {
    const result = await dispatch(
      updateEmployeeTaskStatus({ id: taskId, status: newStatus }),
    );
    if (updateEmployeeTaskStatus.fulfilled.match(result)) {
      showToastMessage(
        `Task marked as ${newStatus.replace("_", " ")}`,
        "success",
      );
      dispatch(fetchDashboardData());
    } else {
      showToastMessage(result.payload || "Failed to update status", "error");
    }
  };

  // Prepare chart data from attendance history - Line chart version
  const getChartData = () => {
    if (
      !dashboardData?.attendance_history ||
      dashboardData.attendance_history.length === 0
    ) {
      return {
        labels: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"],
        datasets: [
          {
            label: "Hours Worked",
            data: [0, 0, 0, 0, 0, 0, 0],
            borderColor: primaryColor || "#2ecc71",
            backgroundColor: primaryColor ? `${primaryColor}20` : "#2ecc7120",
            borderWidth: 2.5,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: primaryColor || "#2ecc71",
            pointBorderColor: "#fff",
            pointBorderWidth: 2,
            tension: 0.3,
            fill: true,
          },
        ],
      };
    }

    const last7Days = [];
    const hoursWorked = [];

    const [todayY, todayM, todayD] = getTodayInTimezone(workTimezone)
      .split("-")
      .map(Number);

    for (let i = 6; i >= 0; i--) {
      const date = new Date(Date.UTC(todayY, todayM - 1, todayD - i));

      const day = String(date.getUTCDate()).padStart(2, "0");
      const month = String(date.getUTCMonth() + 1).padStart(2, "0");
      const year = date.getUTCFullYear();
      const dateStr = `${day}/${month}/${year}`;

      const dayName = date.toLocaleDateString("en-US", {
        weekday: "short",
        timeZone: "UTC",
      });
      last7Days.push(dayName);

      const attendance = dashboardData.attendance_history.find(
        (a) => a.log_date === dateStr,
      );

      if (
        attendance &&
        attendance.punch_in &&
        attendance.punch_out &&
        attendance.punch_out !== "--"
      ) {
        let hours = 0;
        if (attendance.working_hours && attendance.working_hours !== "--") {
          const hoursMatch = attendance.working_hours.match(/(\d+)\s*hrs?/);
          const minsMatch = attendance.working_hours.match(/(\d+)\s*mins?/);

          if (hoursMatch) {
            hours = parseInt(hoursMatch[1], 10);
          }
          if (minsMatch) {
            hours += parseInt(minsMatch[1], 10) / 60;
          }
        } else {
          const parseTime = (timeStr) => {
            if (!timeStr || timeStr === "--") return null;
            const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
            if (match) {
              let hours = parseInt(match[1], 10);
              const minutes = parseInt(match[2], 10);
              const ampm = match[3].toUpperCase();

              if (ampm === "PM" && hours !== 12) hours += 12;
              if (ampm === "AM" && hours === 12) hours = 0;

              return { hours, minutes };
            }
            return null;
          };

          const punchIn = parseTime(attendance.punch_in);
          const punchOut = parseTime(attendance.punch_out);

          if (punchIn && punchOut) {
            let diffHours = punchOut.hours - punchIn.hours;
            let diffMins = punchOut.minutes - punchIn.minutes;

            if (diffMins < 0) {
              diffHours -= 1;
              diffMins += 60;
            }

            hours = diffHours + diffMins / 60;
          }
        }

        hoursWorked.push(Math.round(hours * 10) / 10);
      } else {
        hoursWorked.push(0);
      }
    }

    const getGradient = (context) => {
      const chart = context.chart;
      const { ctx, chartArea } = chart;
      if (!chartArea) {
        return primaryColor ? `${primaryColor}80` : "#2ecc7180";
      }
      const gradient = ctx.createLinearGradient(
        0,
        chartArea.bottom,
        0,
        chartArea.top,
      );
      gradient.addColorStop(
        0,
        primaryColor ? `${primaryColor}20` : "#2ecc7120",
      );
      gradient.addColorStop(
        1,
        primaryColor ? `${primaryColor}80` : "#2ecc7180",
      );
      return gradient;
    };

    return {
      labels: last7Days,
      datasets: [
        {
          label: "Hours Worked",
          data: hoursWorked,
          borderColor: primaryColor || "#2ecc71",
          backgroundColor: getGradient,
          borderWidth: 2.5,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: primaryColor || "#2ecc71",
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          tension: 0.3,
          fill: true,
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "top",
        align: "center",
        labels: {
          usePointStyle: true,
          pointStyle: "circle",
          boxWidth: 8,
          font: {
            size: 11,
            weight: "bold",
          },
        },
      },
      tooltip: {
        backgroundColor: "rgba(0,0,0,0.8)",
        titleColor: "#fff",
        bodyColor: "#ddd",
        borderColor: primaryColor || "#2ecc71",
        borderWidth: 1,
        callbacks: {
          label: (context) => {
            const hours = context.raw;
            return hours > 0 ? `${hours} hours` : "No data";
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 10,
        grid: {
          color: "rgba(0,0,0,0.05)",
          drawBorder: false,
        },
        title: {
          display: true,
          text: "Hours",
          font: { size: 11, weight: "bold" },
          color: "#888",
        },
        ticks: {
          stepSize: 2,
          callback: (value) => `${value}h`,
          padding: 8,
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: { size: 11, weight: "bold" },
          padding: 8,
        },
      },
    },
    elements: {
      line: {
        borderJoin: "round",
      },
      point: {
        hoverRadius: 8,
      },
    },
    layout: {
      padding: {
        top: 10,
        bottom: 10,
        left: 5,
        right: 5,
      },
    },
  };

  const getEmployeeName = () => {
    if (dashboardData?.employee) {
      return `${dashboardData.employee.first_name} ${dashboardData.employee.last_name}`;
    }
    return user?.name || "User";
  };

  const getEmployeeRole = () => {
    if (dashboardData?.employee) {
      return `Employee ID: ${dashboardData.employee.employee_id}`;
    }
    return user?.role?.name || user?.role || "Employee";
  };

  // Determine if button should be disabled
  const isButtonDisabled = () => {
    if (loading || isSubmitting || punchStatusLoading) return true;
    if (hasLeaveToday && !isActuallyPunchedIn) return true;
    return false;
  };

  // Get button text
  const getButtonText = () => {
    if (loading || isSubmitting || punchStatusLoading) return "Processing...";
    if (hasLeaveToday && !isActuallyPunchedIn) return "On Leave Today";
    if (isActuallyPunchedIn) return "Punch Out";
    return "Punch In";
  };

  // Get status display
  const getStatusDisplay = () => {
    if (hasLeaveToday && !isActuallyPunchedIn) {
      return { text: "On Leave Today", color: "text-amber-500" };
    }
    if (isActuallyPunchedIn) {
      return { text: "Punched In ✓", color: "text-green-500" };
    }
    if (todayAttendance.punched_out === true) {
      return { text: "Punched Out ✓", color: "text-blue-500" };
    }
    return { text: "Not Punched In", color: "text-gray-400" };
  };

  const statusDisplay = getStatusDisplay();
  const displayPunchTime = punchInTimeFromApi || todayAttendance.punch_in_time;

  // Update duration every second when punched in and timer is active
  useEffect(() => {
    if (isActuallyPunchedIn && (rawPunchIn || displayPunchTime)) {
      const updateDuration = () => {
        const newDuration = getDuration();
        setCurrentDuration(newDuration);
      };
      updateDuration();

      const interval = setInterval(updateDuration, 1000);
      return () => clearInterval(interval);
    } else {
      setCurrentDuration("00h 00m 00s");
    }
  }, [
    isActuallyPunchedIn,
    displayPunchTime,
    rawPunchIn,
    showTimer,
    totalBreakMs,
    isOnBreak,
    breakStartTime,
    workTimezone,
  ]);

  const getAvatarUrl = (avatarPath) => {
    if (!avatarPath) return null;

    if (avatarPath.startsWith("http://") || avatarPath.startsWith("https://")) {
      return avatarPath;
    }

    const baseUrl =
      import.meta.env.VITE_API_URL?.replace("/api", "") ||
      window.location.origin;

    if (avatarPath.startsWith("avatars/")) {
      return `${baseUrl}/storage/${avatarPath}`;
    }
    if (avatarPath.startsWith("storage/")) {
      return `${baseUrl}/${avatarPath}`;
    }
    if (avatarPath.startsWith("/storage/")) {
      return `${baseUrl}${avatarPath}`;
    }

    return `${baseUrl}/storage/${avatarPath}`;
  };

  const getDuration = () => {
    if (!rawPunchIn && !displayPunchTime) return "00h 00m 00s";

    let startTime = null;

    // 1) Try raw_punch_in first (usually a full ISO / datetime string)
    if (rawPunchIn) {
      startTime = parsePunchTime(rawPunchIn);
      if (!startTime || isNaN(startTime.getTime())) {
        const isoRaw =
          typeof rawPunchIn === "string"
            ? rawPunchIn.replace(" ", "T")
            : rawPunchIn;
        const parsedRaw = new Date(isoRaw);
        if (!isNaN(parsedRaw.getTime())) {
          startTime = parsedRaw;
        }
      }
    }

    // 2) Fallback to displayPunchTime (may be "08:56 AM")
    if ((!startTime || isNaN(startTime.getTime())) && displayPunchTime) {
      startTime = parsePunchTime(displayPunchTime);
    }
    if ((!startTime || isNaN(startTime.getTime())) && displayPunchTime) {
      // Safari-safe fallback: attach today's date to a time-only string
      const m =
        typeof displayPunchTime === "string"
          ? displayPunchTime.match(/(\d+):(\d+)\s*(AM|PM)/i)
          : null;
      if (m) {
        let hours = parseInt(m[1], 10);
        const minutes = parseInt(m[2], 10);
        const ampm = m[3].toUpperCase();
        if (ampm === "PM" && hours !== 12) hours += 12;
        if (ampm === "AM" && hours === 12) hours = 0;
        const d = new Date();
        d.setHours(hours, minutes, 0, 0);
        startTime = d;
      }
    }

    if (!startTime || isNaN(startTime.getTime())) return "00h 00m 00s";

    let endTime;
    if (isActuallyPunchedIn) {
      endTime = new Date();
    } else if (
      todayAttendance.punched_out === true &&
      todayAttendance.punch_out_time !== "--"
    ) {
      const outTime =
        todayAttendance.punch_out_time || todayAttendance.punch_out;
      if (outTime && outTime !== "--") {
        endTime = parsePunchTime(outTime);
      } else {
        endTime = new Date();
      }
    } else {
      return "00h 00m 00s";
    }

    if (!endTime || isNaN(endTime.getTime())) return "00h 00m 00s";

    let totalElapsedMs = Math.max(0, endTime - startTime);

    let currentBreakMs = 0;
    if (isOnBreak && breakStartTime) {
      const breakStart = parseBreakDate(breakStartTime, workTimezone);
      if (breakStart && !isNaN(breakStart.getTime())) {
        currentBreakMs = Math.max(0, new Date() - breakStart);
      }
    }

    let workDurationMs = Math.max(
      0,
      totalElapsedMs - totalBreakMs - currentBreakMs,
    );

    const h = Math.floor(workDurationMs / 3600000);
    const m = Math.floor((workDurationMs % 3600000) / 60000);
    const s = Math.floor((workDurationMs % 60000) / 1000);

    return `${h.toString().padStart(2, "0")}h ${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`;
  };

  const formatBreakDuration = (ms) => {
    if (!ms || ms <= 0) return "00h 00m 00s";

    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);

    return `${h.toString().padStart(2, "0")}h ${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`;
  };

  const isHR =
    dashboardData?.is_hr === true ||
    user?.type === "hr" ||
    user?.role?.name?.toLowerCase() === "hr";

  useEffect(() => {
    if (displayPunchTime) {
      console.log("Raw punch time from API:", displayPunchTime);
      console.log("Formatted punch time:", formatPunchTime(displayPunchTime));
    }
  }, [displayPunchTime]);

  const employeeAvatar = dashboardData?.employee?.avatar
    ? getAvatarUrl(dashboardData.employee.avatar)
    : user?.avatar
      ? getAvatarUrl(user.avatar)
      : null;

  return (
    <div>
      {/* Welcome Banner with Theme Support */}
      <div
        className="welcome-banner rounded-xl p-5 md:p-7 mb-7 flex flex-col md:flex-row justify-between items-center gap-5"
        style={gradientStyle}
      >
        <div className="welcome-left flex items-center gap-5 flex-wrap">
          <div className="welcome-avatar w-16 h-16 rounded-xl overflow-hidden border-3 border-white shadow-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
            {employeeAvatar ? (
              <img
                src={employeeAvatar}
                alt={getEmployeeName()}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = "none";
                  e.target.parentElement.innerHTML = `<i class="fas fa-user text-white text-3xl"></i>`;
                }}
              />
            ) : (
              <i className="fas fa-user text-white text-3xl"></i>
            )}
          </div>
          <div className="welcome-text">
            <h2 className="text-xl md:text-2xl font-bold text-white">
              Welcome, {getEmployeeName()}! 👋
            </h2>
            <p className="text-white/90 text-xs md:text-sm">
              {getEmployeeRole()}
            </p>
            {(() => {
              const dailyQuote = getDailyQuote(
                getTodayInTimezone(workTimezone),
              );
              return (
                <p className="text-white/80 text-xs md:text-[13px] italic mt-2 max-w-xl leading-relaxed">
                  “{dailyQuote.text}”
                  {dailyQuote.author && (
                    <span className="not-italic font-medium ml-1">
                      — {dailyQuote.author}
                    </span>
                  )}
                </p>
              );
            })()}
          </div>
        </div>
        <div className="datetime-info text-center md:text-right text-white">
          <div className="time text-2xl md:text-3xl font-bold">
            {currentTime}
          </div>
          <div className="date text-xs opacity-90">{currentDate}</div>
        </div>
      </div>

      <DailyQuote
        dateStr={getTodayInTimezone(workTimezone)}
        name={dashboardData?.employee?.first_name}
      />

      {/* Location Info */}
      {renderLocationInfo()}

      {/* Punch Card */}
      <div className="punch-card bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 md:p-6 mb-7 flex flex-col md:flex-row justify-between items-center gap-5">
        <div className="punch-stats flex gap-8 md:gap-10 flex-wrap justify-center">
          <div className="punch-item text-center">
            <div className="punch-label text-xs text-[var(--muted)] mb-2">
              Today's Date
            </div>
            <div className="punch-value text-sm font-semibold text-[var(--text)]">
              {currentDate}
            </div>
          </div>

          <div className="punch-item text-center">
            <div className="punch-label text-xs text-[var(--muted)] mb-2">
              Punch In Time
            </div>
            <div
              className={`punch-value text-2xl font-bold ${isActuallyPunchedIn ? "text-green-500" : "text-[var(--text)]"}`}
            >
              {formatPunchTime(displayPunchTime)}
            </div>
          </div>
          <div className="punch-item text-center">
            <div className="punch-label text-xs text-[var(--muted)] mb-2">
              Duration
            </div>
            <div className="punch-value text-2xl font-bold text-blue-500">
              {currentDuration}
            </div>

            {showTimer &&
              isOnBreak &&
              breakStartTime &&
              (() => {
                const breakStart = parseBreakDate(breakStartTime, workTimezone);
                if (!breakStart) return null;
                return (
                  <div className="mt-1 text-[11px] font-semibold text-amber-500 flex items-center justify-center gap-1 animate-pulse">
                    <i className="fas fa-coffee"></i>
                    <span>
                      Break:{" "}
                      {formatBreakDuration(
                        Math.max(0, new Date() - breakStart),
                      )}
                    </span>
                  </div>
                );
              })()}
          </div>
          <div className="punch-item text-center">
            <div className="punch-label text-xs text-[var(--muted)] mb-2">
              Status
            </div>
            <div
              className={`punch-value text-lg font-bold ${isOnBreak ? "text-amber-500" : statusDisplay.color}`}
            >
              {isOnBreak ? "On Break" : statusDisplay.text}
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          {isActuallyPunchedIn && showTimer && (
            <button
              onClick={handleBreakToggle}
              disabled={breakToggling}
              className={`break-btn border-none text-white py-3 px-6 rounded-full font-semibold text-sm cursor-pointer transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed ${isOnBreak ? "bg-amber-500 hover:bg-amber-600" : "bg-blue-500 hover:bg-blue-600"}`}
            >
              {breakToggling ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  Please wait...
                </>
              ) : (
                <>
                  <i
                    className={`fas ${isOnBreak ? "fa-play" : "fa-pause"}`}
                  ></i>
                  {isOnBreak ? "Resume Work" : "Take Break"}
                </>
              )}
            </button>
          )}
          <button
            onClick={handlePunch}
            disabled={isButtonDisabled() || isOnBreak}
            className={`punch-btn border-none text-white py-3 px-8 rounded-full font-semibold text-sm transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed ${
              hasLeaveToday && !isActuallyPunchedIn
                ? "bg-amber-600 hover:bg-amber-700 opacity-90 cursor-not-allowed"
                : isActuallyPunchedIn
                  ? "bg-red-500 hover:bg-red-600"
                  : "bg-green-500 hover:bg-green-600"
            }`}
          >
            <i
              className={`fas ${
                hasLeaveToday && !isActuallyPunchedIn
                  ? "fa-calendar-minus"
                  : isActuallyPunchedIn
                    ? "fa-sign-out-alt"
                    : "fa-fingerprint"
              }`}
            ></i>
            {getButtonText()}
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid grid grid-cols-2 md:grid-cols-3 gap-5 mb-7">
        <div className="stat-card bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 text-center hover:-translate-y-0.5 hover:shadow-md transition-all">
          <div className="stat-icon w-12 h-12 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center text-2xl mx-auto mb-3">
            <i className="fas fa-calendar-check"></i>
          </div>
          <div className="stat-number text-3xl font-extrabold text-green-600">
            {dashboardData?.days_present}
          </div>
          <div className="stat-label text-xs text-[var(--muted)]">
            Days Present
          </div>
        </div>
        <div className="stat-card bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 text-center hover:-translate-y-0.5 hover:shadow-md transition-all">
          <div className="stat-icon w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center text-2xl mx-auto mb-3">
            <i className="fas fa-calendar-alt"></i>
          </div>
          <div className="stat-number text-3xl font-extrabold text-blue-500">
            {dashboardData?.leave_stats?.total_taken || 0}
          </div>
          <div className="stat-label text-xs text-[var(--muted)]">
            Leaves Taken
          </div>
        </div>
        <div className="stat-card bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 text-center hover:-translate-y-0.5 hover:shadow-md transition-all">
          <div className="stat-icon w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center text-2xl mx-auto mb-3">
            <i className="fas fa-hourglass-half"></i>
          </div>
          <div className="stat-number text-3xl font-extrabold text-amber-500">
            {dashboardData?.leave_stats?.balance || 0}
          </div>
          <div className="stat-label text-xs text-[var(--muted)]">
            Leave Balance
          </div>
        </div>
      </div>

      {/* ─── Upcoming Reminders (HR only) ───────────────────────── */}
      {isHR && (
        <>
          <div className="section-label text-xs font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500 mt-6 mb-2">
            Reminders
          </div>
          <div className="mb-7 h-[480px]">
            <UpcomingReminders
              birthdays={
                dashboardData?.birthdays ||
                dashboardData?.recent_data?.birthdays ||
                []
              }
              specialDays={
                dashboardData?.employee_special_days ||
                dashboardData?.special_days ||
                dashboardData?.recent_data?.employee_special_days ||
                dashboardData?.recent_data?.special_days ||
                []
              }
              maxItems={10}
            />
          </div>
        </>
      )}

      {(dashboardData?.is_hr || dashboardData?.is_team_lead) && (
        <div className="mb-7">
          <LeavesByDepartment
            leavesByDepartment={dashboardData?.leaves_today_by_department || {}}
            userType={dashboardData?.is_hr ? "hr" : "team_lead"}
          />
        </div>
      )}

      {/* Chart and Recent Activity Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 mb-7">
        {/* Tasks Card */}
        <div className="tasks-card bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 flex flex-col h-[380px] shadow-sm">
          <div className="flex justify-between items-center mb-5 pb-3 border-b border-[var(--border)]">
            <h3 className="text-base font-semibold text-[var(--text)] flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                <i className="fas fa-tasks text-green-500"></i>
              </div>
              My Assigned Tasks
            </h3>
          </div>

          <div className="flex overflow-x-auto gap-2 mb-3 pb-2 custom-scrollbar">
            {[
              "today_assigned_tasks",
              "all_tasks",
              "assigned",
              "in_progress",
              "completed",
              "on_hold",
            ].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTaskTab(tab)}
                className={`shrink-0 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                  activeTaskTab === tab
                    ? "bg-green-500 text-white"
                    : "bg-[var(--surface2)] text-[var(--muted)] hover:bg-[var(--border)]"
                }`}
              >
                {tab === "today_assigned_tasks"
                  ? "Today's Tasks"
                  : tab === "all_tasks"
                    ? "All Tasks"
                    : tab === "assigned"
                      ? "Assigned"
                      : tab === "in_progress"
                        ? "In Progress"
                        : tab === "on_hold"
                          ? "Hold"
                          : "Completed"}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {loading ? (
              <div className="flex justify-center items-center h-full min-h-[200px]">
                <i className="fas fa-spinner fa-spin text-green-500 text-2xl"></i>
              </div>
            ) : (
              (() => {
                const allTasks = dashboardData?.tasks?.all_tasks || [];
                const todayTasks =
                  dashboardData?.tasks?.today_assigned_tasks || [];

                let displayTasks = [];

                if (activeTaskTab === "today_assigned_tasks") {
                  displayTasks = todayTasks;
                } else if (activeTaskTab === "all_tasks") {
                  displayTasks = allTasks;
                } else if (activeTaskTab === "assigned") {
                  displayTasks = allTasks.filter(
                    (task) => task.status === "assigned",
                  );
                } else {
                  displayTasks = allTasks.filter((task) => {
                    const taskStatus = task.status || "pending";
                    const mappedStatus =
                      STATUS_TAB_MAP[taskStatus] || "in_progress";
                    return mappedStatus === activeTaskTab;
                  });
                }

                return displayTasks.length > 0 ? (
                  <div className="flex flex-col gap-3">
                    {displayTasks.map((task) => {
                      const currentStatus = task.status || "pending";
                      const statusColor = getStatusColor(currentStatus);
                      const statusLabel = getStatusLabel(currentStatus);

                      return (
                        <div
                          key={task.id}
                          className="group p-4 border border-[var(--border)] rounded-xl hover:border-green-400 hover:shadow-md transition-all bg-[var(--surface)] flex flex-col gap-3 cursor-default"
                        >
                          <div className="flex justify-between items-start gap-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="text-sm font-bold text-[var(--text)] group-hover:text-green-600 transition-colors">
                                  {task.title || task.name}
                                </h4>
                                <span
                                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${statusColor} bg-opacity-10`}
                                >
                                  {statusLabel}
                                </span>
                              </div>
                              {(task.project?.name ||
                                task.project_name ||
                                task.project?.project_name) && (
                                <p className="text-[11px] text-[var(--muted)] font-medium flex items-center gap-1 mb-1">
                                  <i className="fas fa-folder-open text-gray-400 w-3"></i>
                                  {task.project?.name ||
                                    task.project_name ||
                                    task.project?.project_name}
                                </p>
                              )}
                              {(task.assign_by ||
                                task.assigned_by?.name ||
                                task.assignedBy?.name) && (
                                <p className="text-[11px] text-[var(--muted)] font-medium flex items-center gap-1">
                                  <i className="fas fa-user-tie text-gray-400 w-3"></i>
                                  By:{" "}
                                  {task.assign_by ||
                                    task.assigned_by?.name ||
                                    task.assignedBy?.name}
                                </p>
                              )}
                            </div>

                            <div className="shrink-0 bg-gray-50 dark:bg-gray-800/50 rounded-lg p-1 border border-gray-100 dark:border-gray-700 shadow-inner">
                              <select
                                value={currentStatus}
                                onChange={(e) =>
                                  handleTaskStatusUpdate(
                                    task.id,
                                    e.target.value,
                                  )
                                }
                                className={`text-[10px] font-bold rounded px-2 py-1 outline-none cursor-pointer border-none bg-transparent transition-colors ${statusColor}`}
                              >
                                <option
                                  value="assigned"
                                  className="text-gray-600"
                                >
                                  Assigned
                                </option>
                                <option
                                  value="in_progress"
                                  className="text-blue-600"
                                >
                                  In Progress
                                </option>
                                <option
                                  value="completed"
                                  className="text-green-600"
                                >
                                  Completed
                                </option>
                                <option
                                  value="on_hold"
                                  className="text-amber-600"
                                >
                                  On Hold
                                </option>
                              </select>
                            </div>
                          </div>

                          {(task.task_description ||
                            task.description ||
                            task.remarks) && (
                            <div className="text-xs text-[var(--muted)] bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg border border-gray-100 dark:border-gray-700/50 line-clamp-2">
                              {task.task_description ||
                                task.description ||
                                task.remarks}
                            </div>
                          )}

                          <div className="flex items-center justify-between mt-auto pt-3 border-t border-dashed border-[var(--border)]">
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
                                <i
                                  className={`far fa-clock ${task.due_date && new Date(task.due_date) < new Date() && currentStatus !== "completed" ? "text-red-500" : ""}`}
                                ></i>
                                <span
                                  className={
                                    task.due_date &&
                                    new Date(task.due_date) < new Date() &&
                                    currentStatus !== "completed"
                                      ? "text-red-500"
                                      : ""
                                  }
                                >
                                  {task.due_date
                                    ? `Due: ${new Date(task.due_date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`
                                    : "No due date"}
                                </span>
                              </div>
                              {task.assigned_date && (
                                <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                                  <i className="fas fa-calendar-plus"></i>
                                  <span>
                                    Assigned:{" "}
                                    {new Date(
                                      task.assigned_date,
                                    ).toLocaleDateString("en-GB", {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </span>
                                </div>
                              )}
                            </div>
                            <div
                              className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-md h-fit ${
                                task.priority === "high"
                                  ? "bg-red-50 text-red-600 dark:bg-red-900/20"
                                  : task.priority === "medium"
                                    ? "bg-amber-50 text-amber-600 dark:bg-amber-900/20"
                                    : "bg-green-50 text-green-600 dark:bg-green-900/20"
                              }`}
                            >
                              <i className="fas fa-bolt"></i>{" "}
                              {task.priority?.charAt(0).toUpperCase() +
                                task.priority?.slice(1) || "Normal"}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-[var(--muted)] min-h-[200px]">
                    <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mb-3">
                      <i className="fas fa-check-double text-2xl text-green-500"></i>
                    </div>
                    <p className="text-sm font-semibold text-[var(--text)]">
                      No tasks found
                    </p>
                    <p className="text-xs mt-1">
                      Try selecting a different tab
                    </p>
                  </div>
                );
              })()
            )}
          </div>
        </div>
        {/* Recent Activity Section */}
        <div className="recent-activity bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 flex flex-col h-[380px] shadow-sm">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-base font-semibold text-[var(--text)] flex items-center gap-2">
              <i className="fas fa-history text-blue-500"></i>
              Recent Activity
            </h3>
            <div className="flex bg-[var(--surface2)] rounded-lg p-1">
              <button
                onClick={() => setActiveActivityTab("attendance")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  activeActivityTab === "attendance"
                    ? "bg-white dark:bg-gray-700 text-[var(--text)] shadow-sm"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                Attendance
              </button>
              <button
                onClick={() => setActiveActivityTab("breaks")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  activeActivityTab === "breaks"
                    ? "bg-white dark:bg-gray-700 text-[var(--text)] shadow-sm"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                Breaks
              </button>
            </div>
          </div>

          <div className="overflow-x-auto overflow-y-auto -mx-1 px-1 flex-1 custom-scrollbar">
            {activeActivityTab === "attendance" ? (
              dashboardData?.attendance_history?.length > 0 ? (
                <table className="w-full text-sm relative">
                  <thead className="sticky top-0 bg-[var(--surface)] z-10">
                    <tr className="bg-[var(--surface2)] rounded-lg">
                      <th className="text-left py-3 px-4 text-[var(--muted)] font-semibold text-xs uppercase tracking-wider">
                        Date
                      </th>
                      <th className="text-left py-3 px-4 text-[var(--muted)] font-semibold text-xs uppercase tracking-wider">
                        Punch In
                      </th>
                      <th className="text-left py-3 px-4 text-[var(--muted)] font-semibold text-xs uppercase tracking-wider">
                        Location
                      </th>
                      <th className="text-left py-3 px-4 text-[var(--muted)] font-semibold text-xs uppercase tracking-wider">
                        Punch Out
                      </th>
                      <th className="text-left py-3 px-4 text-[var(--muted)] font-semibold text-xs uppercase tracking-wider">
                        Hours
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboardData.attendance_history.map(
                      (attendance, index) => {
                        const dateParts = attendance.log_date.split("/");
                        const dateObj = new Date(
                          dateParts[2],
                          dateParts[1] - 1,
                          dateParts[0],
                        );

                        const formattedDate = dateObj.toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                          },
                        );

                        const locationAddress = attendance.punch_in_address;

                        return (
                          <tr
                            key={index}
                            className="border-b border-[var(--border)]"
                          >
                            <td className="py-3 px-4">
                              <div>
                                <div className="text-[var(--text)] font-medium">
                                  {formattedDate}
                                </div>
                                <div className="text-xs text-[var(--muted)]">
                                  {dateObj.toLocaleDateString("en-US", {
                                    weekday: "short",
                                  })}
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              {attendance.punch_in &&
                              attendance.punch_in !== "--" ? (
                                <div className="text-[var(--text)] font-medium">
                                  {attendance.punch_in}
                                </div>
                              ) : (
                                <span className="text-[var(--muted)]">—</span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              {locationAddress && (
                                <div className="text-xs text-[var(--muted)]">
                                  <i className="fas fa-map-marker-alt text-green-500 text-xs mr-1"></i>
                                  {locationAddress.substring(0, 40)}
                                  {locationAddress.length > 40 ? "..." : ""}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              {attendance.punch_out &&
                              attendance.punch_out !== "--" ? (
                                <div className="text-[var(--text)] font-medium">
                                  {attendance.punch_out}
                                </div>
                              ) : (
                                <span className="text-[var(--muted)]">—</span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              {attendance.working_hours !== "--" ? (
                                <div className="text-[var(--text)] font-bold">
                                  {attendance.working_hours}
                                </div>
                              ) : (
                                <span className="text-[var(--muted)]">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      },
                    )}
                  </tbody>
                </table>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-[var(--muted)] py-10">
                  <i className="fas fa-calendar-times text-3xl mb-3 text-gray-300 dark:text-gray-600"></i>
                  <p className="text-sm font-medium">
                    No attendance records found
                  </p>
                </div>
              )
            ) : (
              <div className="flex flex-col h-full">
                <div className="flex bg-[var(--surface2)] rounded-lg p-1 w-fit mb-3">
                  <button
                    onClick={() => setActiveBreakTab("today")}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                      activeBreakTab === "today"
                        ? "bg-white dark:bg-gray-700 text-[var(--text)] shadow-sm"
                        : "text-[var(--muted)] hover:text-[var(--text)]"
                    }`}
                  >
                    Today's Breaks
                  </button>
                  <button
                    onClick={() => setActiveBreakTab("all")}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                      activeBreakTab === "all"
                        ? "bg-white dark:bg-gray-700 text-[var(--text)] shadow-sm"
                        : "text-[var(--muted)] hover:text-[var(--text)]"
                    }`}
                  >
                    All Breaks
                  </button>
                </div>

                {(() => {
                  const todayBreaks = employeeBreaks?.breaks || [];
                  const historyBreaks =
                    dashboardData?.attendance_history?.flatMap(
                      (a) => a.breaks || [],
                    ) || [];

                  const allBreaksMap = new Map();
                  [...historyBreaks, ...todayBreaks].forEach((b) => {
                    if (b && b.id) {
                      allBreaksMap.set(b.id, b);
                    } else if (b && b.start_time) {
                      allBreaksMap.set(b.start_time, b);
                    }
                  });

                  const rawBreaks = Array.from(allBreaksMap.values());
                  const todayDateStr = getTodayInTimezone(workTimezone);

                  const displayBreaks =
                    activeBreakTab === "today"
                      ? rawBreaks.filter((b) => {
                          if (b.date) {
                            return b.date === todayDateStr;
                          }
                          return (
                            getDatePartInTimezone(
                              b.start_time,
                              workTimezone,
                            ) === todayDateStr
                          );
                        })
                      : rawBreaks;

                  return displayBreaks.length > 0 ? (
                    <table className="w-full text-sm relative">
                      <thead className="sticky top-0 bg-[var(--surface)] z-10">
                        <tr className="bg-[var(--surface2)] rounded-lg">
                          <th className="text-left py-3 px-4 text-[var(--muted)] font-semibold text-xs uppercase tracking-wider">
                            Date
                          </th>
                          <th className="text-left py-3 px-4 text-[var(--muted)] font-semibold text-xs uppercase tracking-wider">
                            Start Time
                          </th>
                          <th className="text-left py-3 px-4 text-[var(--muted)] font-semibold text-xs uppercase tracking-wider">
                            End Time
                          </th>
                          <th className="text-left py-3 px-4 text-[var(--muted)] font-semibold text-xs uppercase tracking-wider">
                            Duration
                          </th>
                          {activeBreakTab === "all" && (
                            <th className="text-left py-3 px-4 text-[var(--muted)] font-semibold text-xs uppercase tracking-wider">
                              Actions
                            </th>
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {(() => {
                          if (activeBreakTab === "today") {
                            return displayBreaks.map((b, index) => {
                              let dateStr =
                                b.date ||
                                (b.start_time
                                  ? b.start_time.split("T")[0]
                                  : "-");
                              let formattedDate = dateStr;
                              let dayOfWeek = "";
                              if (dateStr && dateStr.includes("-")) {
                                const dateParts = dateStr.split("-");
                                const dateObj = new Date(
                                  dateParts[0],
                                  dateParts[1] - 1,
                                  dateParts[2],
                                );
                                formattedDate = dateObj.toLocaleDateString(
                                  "en-US",
                                  { month: "short", day: "numeric" },
                                );
                                dayOfWeek = dateObj.toLocaleDateString(
                                  "en-US",
                                  { weekday: "short" },
                                );
                              }

                              return (
                                <tr
                                  key={index}
                                  className="border-b border-[var(--border)] hover:bg-gray-50/50 dark:hover:bg-gray-800/20 transition-colors"
                                >
                                  <td className="py-3 px-4">
                                    <div>
                                      <div className="text-[var(--text)] font-medium">
                                        {formattedDate}
                                      </div>
                                      <div className="text-xs text-[var(--muted)] flex items-center gap-1">
                                        {dayOfWeek}
                                        <span className="text-[10px] opacity-70 ml-1">
                                          (Break #{index + 1})
                                        </span>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-3 px-4">
                                    <div className="flex items-center gap-2">
                                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                                      <span className="font-medium text-[var(--text)]">
                                        {formatBreakDisplayTime(
                                          b.created_at,
                                          b.start_time,
                                        ) || "-"}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="py-3 px-4">
                                    <div className="flex items-center gap-2">
                                      <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                      <span className="font-medium text-[var(--text)]">
                                        {b.end_time
                                          ? formatBreakDisplayTime(
                                              b.updated_at,
                                              b.end_time,
                                            )
                                          : "-"}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="py-3 px-4 font-medium text-[var(--text)]">
                                    {b.duration_minutes
                                      ? `${b.duration_minutes} mins`
                                      : "-"}
                                  </td>
                                </tr>
                              );
                            });
                          }

                          const groupedBreaks = displayBreaks.reduce(
                            (acc, b) => {
                              const d =
                                b.date ||
                                (b.start_time
                                  ? b.start_time.split("T")[0]
                                  : "-");
                              if (!acc[d]) acc[d] = [];
                              acc[d].push(b);
                              return acc;
                            },
                            {},
                          );

                          const sortedGroupedBreaks = Object.entries(
                            groupedBreaks,
                          ).sort((a, b) => {
                            if (a[0] === "-") return 1;
                            if (b[0] === "-") return -1;
                            return new Date(b[0]) - new Date(a[0]);
                          });

                          return sortedGroupedBreaks.map(
                            ([dateStr, dayBreaks], index) => {
                              let formattedDate = dateStr;
                              let dayOfWeek = "";
                              if (dateStr && dateStr.includes("-")) {
                                const dateParts = dateStr.split("-");
                                const dateObj = new Date(
                                  dateParts[0],
                                  dateParts[1] - 1,
                                  dateParts[2],
                                );
                                formattedDate = dateObj.toLocaleDateString(
                                  "en-US",
                                  { month: "short", day: "numeric" },
                                );
                                dayOfWeek = dateObj.toLocaleDateString(
                                  "en-US",
                                  { weekday: "short" },
                                );
                              }

                              const isExpanded =
                                expandedBreakDates.includes(dateStr);
                              const hasMultiple = dayBreaks.length > 1;
                              const firstBreak = dayBreaks[0];

                              return (
                                <Fragment key={index}>
                                  <tr
                                    className={`border-b border-[var(--border)] ${isExpanded ? "bg-gray-50/50 dark:bg-gray-800/20" : ""}`}
                                  >
                                    <td className="py-3 px-4">
                                      <div>
                                        <div className="text-[var(--text)] font-medium">
                                          {formattedDate}
                                        </div>
                                        <div className="text-xs text-[var(--muted)]">
                                          {dayOfWeek}
                                        </div>
                                      </div>
                                    </td>
                                    <td className="py-3 px-4">
                                      <div className="flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                                        <span className="font-medium text-[var(--text)]">
                                          {formatBreakDisplayTime(
                                            firstBreak.created_at,
                                            firstBreak.start_time,
                                          ) || "-"}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="py-3 px-4">
                                      <div className="flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                        <span className="font-medium text-[var(--text)]">
                                          {firstBreak.end_time
                                            ? formatBreakDisplayTime(
                                                firstBreak.updated_at,
                                                firstBreak.end_time,
                                              )
                                            : "-"}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="py-3 px-4 font-medium text-[var(--text)]">
                                      {firstBreak.duration_minutes
                                        ? `${firstBreak.duration_minutes} mins`
                                        : "-"}
                                    </td>
                                    {activeBreakTab === "all" && (
                                      <td className="py-3 px-4">
                                        {hasMultiple && (
                                          <button
                                            onClick={() =>
                                              toggleExpandedDate(dateStr)
                                            }
                                            className="text-xs text-blue-500 hover:text-blue-600 font-medium whitespace-nowrap"
                                          >
                                            {isExpanded
                                              ? "Hide"
                                              : `View All (${dayBreaks.length})`}
                                          </button>
                                        )}
                                      </td>
                                    )}
                                  </tr>
                                  {isExpanded &&
                                    dayBreaks.slice(1).map((b, bIndex) => (
                                      <tr
                                        key={`${index}-${bIndex}`}
                                        className="border-b border-[var(--border)] bg-gray-50/30 dark:bg-gray-800/10"
                                      >
                                        <td className="py-2 px-4">
                                          <div className="text-xs text-[var(--muted)] flex items-center gap-1">
                                            <i className="fas fa-level-up-alt rotate-90 opacity-50"></i>
                                            Break #{bIndex + 2}
                                          </div>
                                        </td>
                                        <td className="py-2 px-4">
                                          <div className="flex items-center gap-2 text-sm">
                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500/50"></span>
                                            <span className="text-[var(--text)] opacity-80">
                                              {formatBreakDisplayTime(
                                                b.created_at,
                                                b.start_time,
                                              ) || "-"}
                                            </span>
                                          </div>
                                        </td>
                                        <td className="py-2 px-4">
                                          <div className="flex items-center gap-2 text-sm">
                                            <span className="w-1.5 h-1.5 rounded-full bg-green-500/50"></span>
                                            <span className="text-[var(--text)] opacity-80">
                                              {b.end_time
                                                ? formatBreakDisplayTime(
                                                    b.updated_at,
                                                    b.end_time,
                                                  )
                                                : "-"}
                                            </span>
                                          </div>
                                        </td>
                                        <td className="py-2 px-4 text-sm text-[var(--text)] opacity-80">
                                          {b.duration_minutes
                                            ? `${b.duration_minutes} mins`
                                            : "-"}
                                        </td>
                                        {activeBreakTab === "all" && (
                                          <td className="py-2 px-4"></td>
                                        )}
                                      </tr>
                                    ))}
                                </Fragment>
                              );
                            },
                          );
                        })()}
                      </tbody>
                    </table>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-[var(--muted)] py-10">
                      <i className="fas fa-coffee text-3xl mb-3 text-gray-300 dark:text-gray-600"></i>
                      <p className="text-sm font-medium">
                        No{" "}
                        {activeBreakTab === "today"
                          ? "breaks today"
                          : "break records found"}
                      </p>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Punch Out Modal */}
      <PunchOutModal
        isOpen={showPunchOutModal}
        onClose={() => setShowPunchOutModal(false)}
        onSubmit={handlePunchOutSubmit}
        loading={isSubmitting}
        punchInTime={displayPunchTime}
        totalBreakMs={totalBreakMs}
        isOnBreak={isOnBreak}
        breakStartTime={breakStartTime}
        workingHours={workingHoursData}
        workingHoursFromAPI={todayAttendance.working_hours}
        employeeBreaks={employeeBreaks || []}
        timezone={workTimezone}
      />

      {/* Pending Punch Out Modal (Previous Day) */}
      <PendingPunchOutModal
        isOpen={showPendingModal}
        onClose={() => {
          setShowPendingModal(false);
          setPendingPunchError("");
        }}
        onSubmit={handlePendingPunchOut}
        loading={pendingPunchSubmitting}
        pendingDate={pendingPunchDate}
        serverError={pendingPunchError}
      />

      {/* Location Modal */}
      <LocationModal
        isOpen={showLocationModal}
        onClose={() => {
          setShowLocationModal(false);
          setPunchOutData(null);
        }}
        onConfirm={handleLocationConfirm}
        type={punchType}
      />

      {/* Map Modal */}
      {renderMapModal()}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 bg-[var(--surface)] text-[var(--text)] py-3 px-5 rounded-full text-sm font-medium shadow-lg border-l-4 z-50 flex items-center gap-2 animate-slide-up ${
            toast.type === "success"
              ? "border-green-500"
              : toast.type === "warning"
                ? "border-amber-500"
                : "border-red-500"
          }`}
        >
          <i
            className={`fas ${
              toast.type === "success"
                ? "fa-check-circle text-green-500"
                : toast.type === "warning"
                  ? "fa-exclamation-triangle text-amber-500"
                  : "fa-exclamation-circle text-red-500"
            }`}
          ></i>
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
