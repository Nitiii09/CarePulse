import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import Navbar from '../components/Navbar';
import {
  Calendar,
  Clock,
  Search,
  Stethoscope,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
  IndianRupee,
  Award,
  X,
  BadgeCheck,
  Phone,
  User,
  CalendarCheck,
  RefreshCw,
  Building2,
  ClipboardList,
} from 'lucide-react';

const getTodayISO = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export default function PatientDashboard() {
  const [activeTab, setActiveTab] = useState('book'); // 'book' | 'appointments'

  // Catalog & Doctors State
  const [departments, setDepartments] = useState([]);
  const [loadingDepts, setLoadingDepts] = useState(true);
  const [deptError, setDeptError] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [allDoctors, setAllDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  // Doctor Profile Modal State
  const [profileDoctor, setProfileDoctor] = useState(null);

  // Slot Picker & Available Dates State
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [availableDates, setAvailableDates] = useState([]);
  const [loadingDates, setLoadingDates] = useState(false);
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [symptoms, setSymptoms] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  // Patient Appointments State
  const [appointments, setAppointments] = useState([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);

  // Feedback Banners
  const [banner, setBanner] = useState({ type: '', text: '' });

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner({ type: '', text: '' }), 5000);
  };

  const fetchDepartments = async () => {
    setLoadingDepts(true);
    setDeptError('');
    try {
      const res = await axiosClient.get('/public/departments');
      setDepartments(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to load departments', err);
      setDeptError('Could not load departments (server may be waking up).');
    } finally {
      setLoadingDepts(false);
    }
  };

  const fetchDoctors = async (deptId) => {
    setLoadingDoctors(true);
    try {
      const query = deptId ? `?departmentId=${deptId}` : '';
      const res = await axiosClient.get(`/public/doctors${query}`);
      const list = Array.isArray(res.data) ? res.data : [];
      setDoctors(list);
      if (!deptId) {
        setAllDoctors(list);
      }
    } catch (err) {
      console.error('Failed to load doctors', err);
      setDoctors([]);
    } finally {
      setLoadingDoctors(false);
    }
  };

  const fetchMyAppointments = async () => {
    setLoadingAppointments(true);
    try {
      const res = await axiosClient.get('/patient/appointments');
      setAppointments(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to load appointments', err);
    } finally {
      setLoadingAppointments(false);
    }
  };

  useEffect(() => {
    let active = true;
    const initLoad = async () => {
      try {
        const [deptRes, docRes, appRes] = await Promise.allSettled([
          axiosClient.get('/public/departments'),
          axiosClient.get('/public/doctors'),
          axiosClient.get('/patient/appointments'),
        ]);

        if (!active) return;

        if (deptRes.status === 'fulfilled') {
          setDepartments(Array.isArray(deptRes.value.data) ? deptRes.value.data : []);
        } else {
          setDeptError('Could not load departments (server may be waking up).');
        }

        if (docRes.status === 'fulfilled') {
          const list = Array.isArray(docRes.value.data) ? docRes.value.data : [];
          setDoctors(list);
          setAllDoctors(list);
        }

        if (appRes.status === 'fulfilled') {
          setAppointments(Array.isArray(appRes.value.data) ? appRes.value.data : []);
        }
      } finally {
        if (active) {
          setLoadingDepts(false);
          setLoadingDoctors(false);
          setLoadingAppointments(false);
        }
      }
    };

    initLoad();
    return () => {
      active = false;
    };
  }, []);

  const handleDepartmentChange = (deptId) => {
    setSelectedDept(String(deptId));
    setSelectedDoctor(null);
    setAvailableDates([]);
    setSlots([]);
    setSelectedSlot(null);
    fetchDoctors(deptId);
  };

  const fetchAvailableSlots = async (doctorId, date) => {
    if (!doctorId || !date) return;
    setLoadingSlots(true);
    setSelectedSlot(null);
    try {
      const res = await axiosClient.get(`/public/doctors/${doctorId}/slots?date=${date}`);
      setSlots(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setSlots([]);
      showBanner('error', err.response?.data?.message || 'Unable to fetch slots for this date');
    } finally {
      setLoadingSlots(false);
    }
  };

  const fetchDoctorAvailableDates = async (doctorId) => {
    setLoadingDates(true);
    const today = getTodayISO();
    try {
      const res = await axiosClient.get(`/public/doctors/${doctorId}/available-dates`);
      const datesList = Array.isArray(res.data) ? res.data : [];
      setAvailableDates(datesList);

      const todayEntry = datesList.find((d) => d.date === today && d.availableCount > 0);
      if (todayEntry) {
        setSelectedDate(today);
        fetchAvailableSlots(doctorId, today);
      } else if (datesList.length > 0) {
        const firstDate = datesList[0].date;
        setSelectedDate(firstDate);
        fetchAvailableSlots(doctorId, firstDate);
      } else {
        setSelectedDate(today);
        fetchAvailableSlots(doctorId, today);
      }
    } catch {
      setAvailableDates([]);
      setSelectedDate(today);
      fetchAvailableSlots(doctorId, today);
    } finally {
      setLoadingDates(false);
    }
  };

  const handleSelectDoctor = (doc) => {
    setSelectedDoctor(doc);
    setSymptoms('');
    setSlots([]);
    setSelectedSlot(null);
    fetchDoctorAvailableDates(doc.id);
  };

  const handleDateChange = (newDate) => {
    setSelectedDate(newDate);
    if (selectedDoctor) {
      fetchAvailableSlots(selectedDoctor.id, newDate);
    }
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!selectedSlot) return;
    setBookingLoading(true);

    try {
      const res = await axiosClient.post('/patient/appointments', {
        timeSlotId: selectedSlot.id,
        symptoms: symptoms.trim() || 'General consultation',
      });

      showBanner(
          'success',
          `Appointment Confirmed! Reference ID: ${res.data.bookingReference} with ${res.data.doctorName}`
      );
      setSelectedSlot(null);
      setSymptoms('');
      fetchDoctorAvailableDates(selectedDoctor.id);
      fetchMyAppointments();
      setActiveTab('appointments');
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Booking failed. Please try another slot.');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    try {
      await axiosClient.patch(`/patient/appointments/${appointmentId}/cancel`);
      showBanner('success', 'Appointment cancelled and time slot released.');
      fetchMyAppointments();
      if (selectedDoctor) {
        fetchDoctorAvailableDates(selectedDoctor.id);
      }
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Could not cancel appointment.');
    }
  };

  const formatTime = (timeStr) => (timeStr ? timeStr.slice(0, 5) : '');

  const formatBookedTimestamp = (isoTimestamp) => {
    if (!isoTimestamp) return null;
    try {
      const dt = new Date(isoTimestamp);
      if (Number.isNaN(dt.getTime())) return isoTimestamp;
      return dt.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    } catch {
      return isoTimestamp;
    }
  };

  const formatReadableDate = (isoDate) => {
    try {
      const [y, m, d] = isoDate.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      return dt.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
      });
    } catch {
      return isoDate;
    }
  };

  const getInitials = (name) => {
    if (!name) return 'DR';
    return name
        .replace(/^Dr\.?\s*/i, '')
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
  };

  const todayISO = getTodayISO();
  const todayAvailability = availableDates.find((d) => d.date === todayISO);

  return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />

        <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          {/* Top Header & Navigation Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Patient Appointment Portal</h1>
              <p className="text-sm text-slate-600 mt-0.5">
                Browse departments, check live slot availability, and manage your visits
              </p>
            </div>

            <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200 shadow-xs self-start">
              <button
                  onClick={() => setActiveTab('book')}
                  className={`px-4 py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
                      activeTab === 'book'
                          ? 'bg-teal-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                Book Appointment
              </button>
              <button
                  onClick={() => {
                    setActiveTab('appointments');
                    fetchMyAppointments();
                  }}
                  className={`px-4 py-2 text-sm font-semibold rounded-lg transition cursor-pointer flex items-center gap-2 ${
                      activeTab === 'appointments'
                          ? 'bg-teal-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                <span>My Appointments</span>
                <span
                    className={`px-2 py-0.5 text-xs rounded-full ${
                        activeTab === 'appointments'
                            ? 'bg-teal-500 text-white'
                            : 'bg-slate-100 text-slate-700'
                    }`}
                >
                {appointments.length}
              </span>
              </button>
            </div>
          </div>

          {/* Status Alert Banner */}
          {banner.text && (
              <div
                  className={`mb-6 p-4 rounded-xl border flex items-center gap-3 text-sm font-medium ${
                      banner.type === 'success'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-rose-50 border-rose-200 text-rose-800'
                  }`}
              >
                {banner.type === 'success' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
                <span>{banner.text}</span>
              </div>
          )}

          {/* TAB 1: BOOK APPOINTMENT */}
          {activeTab === 'book' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Department Filter & Doctor Cards */}
                <div className="lg:col-span-7 space-y-5">
                  {/* Department Filter Card */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <Building2 className="w-4 h-4 text-teal-600" />
                        <span>Select Department</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                            value={selectedDept}
                            onChange={(e) => handleDepartmentChange(e.target.value)}
                            className="sm:w-60 px-3.5 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                        >
                          <option value="">All Departments ({departments.length})</option>
                          {departments.map((dept) => (
                              <option key={dept.id} value={dept.id}>
                                {dept.name}
                              </option>
                          ))}
                        </select>
                        <button
                            type="button"
                            onClick={() => {
                              fetchDepartments();
                              fetchDoctors(selectedDept);
                            }}
                            title="Refresh Departments & Doctors"
                            className="p-2 rounded-xl border border-slate-300 text-slate-600 hover:text-teal-600 hover:border-teal-400 transition cursor-pointer"
                        >
                          <RefreshCw className={`w-4 h-4 ${loadingDepts ? 'animate-spin' : ''}`} />
                        </button>
                      </div>
                    </div>

                    {/* Clickable Department Pills */}
                    {deptError ? (
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center justify-between">
                          <span>{deptError}</span>
                          <button
                              type="button"
                              onClick={() => {
                                fetchDepartments();
                                fetchDoctors(selectedDept);
                              }}
                              className="font-semibold underline cursor-pointer ml-2"
                          >
                            Retry Now
                          </button>
                        </div>
                    ) : (
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                              type="button"
                              onClick={() => handleDepartmentChange('')}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                                  selectedDept === ''
                                      ? 'bg-teal-600 text-white border-teal-600'
                                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-teal-400'
                              }`}
                          >
                            All Departments
                          </button>
                          {departments.map((dept) => {
                            const active = String(selectedDept) === String(dept.id);
                            return (
                                <button
                                    key={dept.id}
                                    type="button"
                                    onClick={() => handleDepartmentChange(dept.id)}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                                        active
                                            ? 'bg-teal-600 text-white border-teal-600'
                                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-teal-400'
                                    }`}
                                >
                                  {dept.name}
                                </button>
                            );
                          })}
                        </div>
                    )}
                  </div>

                  {/* Doctors List */}
                  {loadingDoctors ? (
                      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
                        Loading specialists...
                      </div>
                  ) : doctors.length === 0 ? (
                      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-2">
                        <Search className="w-8 h-8 text-slate-300 mx-auto" />
                        <p className="text-sm font-semibold text-slate-700">
                          No doctors found in this department.
                        </p>
                        <p className="text-xs text-slate-500">
                          Try selecting &ldquo;All Departments&rdquo; or refresh if the server just woke up.
                        </p>
                      </div>
                  ) : (
                      <div className="space-y-4">
                        {doctors.map((doc) => {
                          const isSelected = selectedDoctor?.id === doc.id;
                          return (
                              <div
                                  key={doc.id}
                                  className={`bg-white p-5 rounded-2xl border transition ${
                                      isSelected
                                          ? 'border-teal-600 ring-2 ring-teal-500/20 shadow-sm'
                                          : 'border-slate-200 shadow-xs'
                                  }`}
                              >
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                  <div className="flex items-start gap-3.5">
                                    <div className="bg-teal-50 text-teal-700 p-3 rounded-xl border border-teal-100 shrink-0">
                                      <Stethoscope className="w-6 h-6" />
                                    </div>
                                    <div>
                                      <h3 className="text-lg font-bold text-slate-900">{doc.fullName}</h3>
                                      <p className="text-sm font-medium text-teal-700">
                                        {doc.specializationName} • {doc.departmentName}
                                      </p>
                                      <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                                        {doc.bio || 'Experienced hospital specialist'}
                                      </p>
                                      <div className="flex flex-wrap items-center gap-4 mt-3 text-xs font-medium text-slate-600">
                                <span className="inline-flex items-center gap-1">
                                  <Award className="w-3.5 h-3.5 text-slate-400" />
                                  {doc.experienceYears} yrs exp
                                </span>
                                        <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                                          {doc.consultationDurationMins} mins/slot
                                </span>
                                        <span className="inline-flex items-center gap-0.5 text-slate-900 font-semibold">
                                  <IndianRupee className="w-3.5 h-3.5 text-teal-600" />
                                          {doc.consultationFee}
                                </span>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => setProfileDoctor(doc)}
                                        className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700 hover:border-teal-500 hover:bg-teal-50 hover:text-teal-700 transition cursor-pointer inline-flex items-center gap-1"
                                    >
                                      <User className="w-3.5 h-3.5 text-teal-600" />
                                      <span>View Profile</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleSelectDoctor(doc)}
                                        className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition cursor-pointer ${
                                            isSelected
                                                ? 'bg-teal-600 text-white shadow-xs'
                                                : 'bg-slate-100 text-slate-700 hover:bg-teal-600 hover:text-white'
                                        }`}
                                    >
                                      {isSelected ? 'Viewing Slots' : 'Check Availability'}
                                    </button>
                                  </div>
                                </div>
                              </div>
                          );
                        })}
                      </div>
                  )}
                </div>

                {/* Right Column: Today's Live Availability + Dates + Slot Picker */}
                <div className="lg:col-span-5">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs sticky top-24">
                    {!selectedDoctor ? (
                        <div className="text-center py-12 px-4">
                          <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                          <h3 className="text-base font-semibold text-slate-800">Select a Doctor</h3>
                          <p className="text-xs text-slate-500 mt-1">
                            Click &ldquo;Check Availability&rdquo; on any doctor card to view today&apos;s
                            remaining slots, full-booking status, and upcoming schedule.
                          </p>
                        </div>
                    ) : (
                        <div>
                          <div className="pb-4 border-b border-slate-100 flex items-start justify-between gap-2">
                            <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-teal-600">
                          Doctor Availability
                        </span>
                              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                                {selectedDoctor.fullName}
                              </h3>
                              <p className="text-xs text-slate-500">
                                {selectedDoctor.departmentName} • Fee: ₹{selectedDoctor.consultationFee}
                              </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setProfileDoctor(selectedDoctor)}
                                className="text-xs font-semibold text-teal-600 hover:underline cursor-pointer"
                            >
                              Full Profile
                            </button>
                          </div>

                          {/* Today's Live Status Banner */}
                          {!loadingDates && (
                              <div className="mt-4">
                                {todayAvailability && todayAvailability.availableCount > 0 ? (
                                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                            <span className="font-semibold text-emerald-900 flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              Available Today ({formatReadableDate(todayISO)})
                            </span>
                                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-bold">
                              {todayAvailability.availableCount}{' '}
                                        {todayAvailability.availableCount === 1 ? 'slot left' : 'slots left'}
                            </span>
                                    </div>
                                ) : (
                                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between text-xs">
                            <span className="font-semibold text-rose-900 flex items-center gap-1.5">
                              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                              Fully Booked / No Slots Today
                            </span>
                                      {availableDates.length > 0 && (
                                          <span className="text-rose-700 font-medium">
                                Next: {formatReadableDate(availableDates[0].date)}
                              </span>
                                      )}
                                    </div>
                                )}
                              </div>
                          )}

                          {/* Upcoming Available Dates Quick-Select Pills */}
                          <div className="mt-4">
                            <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                              <CalendarCheck className="w-3.5 h-3.5 text-teal-600" />
                              <span>All Open Dates &amp; Remaining Slots</span>
                            </label>

                            {loadingDates ? (
                                <p className="text-xs text-slate-400 py-2">Checking live schedule...</p>
                            ) : availableDates.length === 0 ? (
                                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                                  All slots are currently booked or no upcoming schedule is published yet.
                                </div>
                            ) : (
                                <div className="flex flex-wrap gap-2">
                                  {availableDates.map((d) => {
                                    const isCurrent = selectedDate === d.date;
                                    return (
                                        <button
                                            key={d.date}
                                            type="button"
                                            onClick={() => handleDateChange(d.date)}
                                            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                                                isCurrent
                                                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                                    : 'bg-emerald-50/70 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                            }`}
                                        >
                                <span>
                                  {d.date === todayISO ? 'Today' : formatReadableDate(d.date)}
                                </span>
                                          <span
                                              className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                                                  isCurrent
                                                      ? 'bg-white/20 text-white'
                                                      : 'bg-emerald-200/80 text-emerald-900'
                                              }`}
                                          >
                                  {d.availableCount} left
                                </span>
                                        </button>
                                    );
                                  })}
                                </div>
                            )}
                          </div>

                          {/* Manual Calendar Picker */}
                          <div className="mt-4">
                            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                              Or Pick Specific Date
                            </label>
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => handleDateChange(e.target.value)}
                                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                            />
                          </div>

                          {/* Available Slots Grid */}
                          <div className="mt-5">
                            <div className="flex items-center justify-between mb-2">
                              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                Slots on {formatReadableDate(selectedDate)}
                              </label>
                              {!loadingSlots && (
                                  <span
                                      className={`text-xs font-bold ${
                                          slots.length > 0 ? 'text-emerald-700' : 'text-rose-600'
                                      }`}
                                  >
                            {slots.length > 0
                                ? `${slots.length} available`
                                : '0 left (Booked)'}
                          </span>
                              )}
                            </div>

                            {loadingSlots ? (
                                <p className="text-xs text-slate-500 py-4">Checking live availability...</p>
                            ) : slots.length === 0 ? (
                                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 text-center">
                                  No open slots left on {selectedDate}. Select another green date above.
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-2.5">
                                  {slots.map((slot) => {
                                    const active = selectedSlot?.id === slot.id;
                                    return (
                                        <button
                                            key={slot.id}
                                            type="button"
                                            onClick={() => setSelectedSlot(slot)}
                                            className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                                                active
                                                    ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                                                    : 'bg-white text-slate-700 border-slate-300 hover:border-teal-500 hover:text-teal-700'
                                            }`}
                                        >
                                          <Clock className="w-3.5 h-3.5" />
                                          <span>
                                  {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                                </span>
                                        </button>
                                    );
                                  })}
                                </div>
                            )}
                          </div>

                          {/* Symptoms & Confirm Form */}
                          {selectedSlot && (
                              <form
                                  onSubmit={handleBookAppointment}
                                  className="mt-5 pt-4 border-t border-slate-100 space-y-4"
                              >
                                <div>
                                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                                    Symptoms / Reason for Visit
                                  </label>
                                  <textarea
                                      rows={2}
                                      required
                                      value={symptoms}
                                      onChange={(e) => setSymptoms(e.target.value)}
                                      placeholder="Describe your symptoms or reason for consultation..."
                                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                                  />
                                </div>

                                <button
                                    type="submit"
                                    disabled={bookingLoading}
                                    className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-sm transition cursor-pointer"
                                >
                                  {bookingLoading
                                      ? 'Confirming Slot...'
                                      : `Confirm Booking (${formatTime(selectedSlot.startTime)})`}
                                </button>
                              </form>
                          )}
                        </div>
                    )}
                  </div>
                </div>
              </div>
          )}

          {/* TAB 2: MY APPOINTMENTS */}
          {activeTab === 'appointments' && (
              <div className="space-y-4">
                {loadingAppointments ? (
                    <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
                      Loading your appointments...
                    </div>
                ) : appointments.length === 0 ? (
                    <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center">
                      <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                      <h3 className="text-base font-semibold text-slate-800">No Appointments Yet</h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Switch to &ldquo;Book Appointment&rdquo; to schedule your first consultation.
                      </p>
                    </div>
                ) : (
                    appointments.map((app) => {
                      const bookedAtFormatted = formatBookedTimestamp(
                          app.bookedAt || app.createdAt || app.bookingTime
                      );
                      const matchedDoctor =
                          allDoctors.find((d) => d.id === app.doctorId) ||
                          doctors.find((d) => d.id === app.doctorId);

                      return (
                          <div
                              key={app.id}
                              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3"
                          >
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                              <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-800">
                            {app.bookingReference}
                          </span>
                                  <span
                                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                                          app.status === 'CONFIRMED'
                                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                              : app.status === 'COMPLETED'
                                                  ? 'bg-sky-50 text-sky-700 border border-sky-200'
                                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                                      }`}
                                  >
                            {app.status}
                          </span>
                                  {bookedAtFormatted && (
                                      <span className="text-[11px] text-slate-500 bg-slate-50 px-2.5 py-0.5 rounded-md border border-slate-200/80">
                              Booked on: <strong className="text-slate-700">{bookedAtFormatted}</strong>
                            </span>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-2.5">
                                  <h3 className="text-lg font-bold text-slate-900">
                                    {app.doctorName}{' '}
                                    <span className="text-sm font-normal text-slate-500">
                              ({app.departmentName} • {app.specializationName})
                            </span>
                                  </h3>
                                </div>

                                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-teal-600" />
                            Appointment Date: <strong className="text-slate-800">{app.slotDate}</strong>
                          </span>
                                  <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-teal-600" />
                            Slot:{' '}
                                    <strong className="text-slate-800">
                              {formatTime(app.startTime)} - {formatTime(app.endTime)}
                            </strong>
                          </span>
                                  <span className="inline-flex items-center gap-0.5 text-slate-800 font-semibold">
                            <IndianRupee className="w-3.5 h-3.5 text-teal-600" />
                                    {app.consultationFee}
                          </span>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 self-start shrink-0">
                                {matchedDoctor && (
                                    <button
                                        type="button"
                                        onClick={() => setProfileDoctor(matchedDoctor)}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-600 hover:text-white border border-teal-200 hover:border-teal-600 rounded-xl transition cursor-pointer"
                                    >
                                      <User className="w-3.5 h-3.5" />
                                      <span>View Doctor Profile</span>
                                    </button>
                                )}

                                {app.status === 'CONFIRMED' && (
                                    <button
                                        type="button"
                                        onClick={() => handleCancelAppointment(app.id)}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-600 hover:text-white border border-rose-200 hover:border-rose-600 rounded-xl transition cursor-pointer"
                                    >
                                      <XCircle className="w-4 h-4" />
                                      <span>Cancel Booking</span>
                                    </button>
                                )}
                              </div>
                            </div>

                            {/* Consultation Summary: Patient Reason + Doctor Recommendation */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-700 flex items-start gap-2">
                                <ClipboardList className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                                <div>
                          <span className="font-semibold text-slate-900 block mb-0.5">
                            Reason for Visit / Symptoms:
                          </span>
                                  <span>{app.symptoms || 'General consultation'}</span>
                                </div>
                              </div>

                              <div
                                  className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                                      app.doctorNotes
                                          ? 'bg-sky-50/80 border-sky-200 text-sky-950'
                                          : 'bg-slate-50/60 border-slate-200/60 text-slate-500'
                                  }`}
                              >
                                <FileText
                                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                                        app.doctorNotes ? 'text-sky-600' : 'text-slate-400'
                                    }`}
                                />
                                <div>
                          <span className="font-semibold block mb-0.5">
                            Doctor&apos;s Recommendation &amp; Notes:
                          </span>
                                  <span>
                            {app.doctorNotes
                                ? app.doctorNotes
                                : app.status === 'COMPLETED'
                                    ? 'Consultation completed (no additional notes recorded).'
                                    : 'Doctor recommendations & prescription notes will appear here after your consultation is completed.'}
                          </span>
                                </div>
                              </div>
                            </div>
                          </div>
                      );
                    })
                )}
              </div>
          )}
        </main>

        {/* DOCTOR PROFILE MODAL (FOR PATIENT VIEW) */}
        {profileDoctor && (
            <div
                onClick={() => setProfileDoctor(null)}
                className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
            >
              <div
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-xl overflow-hidden"
              >
                <div className="bg-gradient-to-r from-teal-600 to-emerald-600 px-6 py-5 text-white flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-xl font-extrabold shrink-0">
                      {getInitials(profileDoctor.fullName)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-bold">{profileDoctor.fullName}</h2>
                        <BadgeCheck className="w-5 h-5 text-emerald-200" />
                      </div>
                      <p className="text-sm text-teal-50 font-medium">
                        {profileDoctor.specializationName}
                      </p>
                      <p className="text-xs text-teal-100 mt-0.5">{profileDoctor.departmentName}</p>
                    </div>
                  </div>

                  <button
                      onClick={() => setProfileDoctor(null)}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 space-y-5">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                      <Award className="w-4 h-4 text-teal-600 mx-auto mb-1" />
                      <div className="text-sm font-bold text-slate-900">
                        {profileDoctor.experienceYears} Years
                      </div>
                      <div className="text-[11px] text-slate-500">Experience</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                      <IndianRupee className="w-4 h-4 text-teal-600 mx-auto mb-1" />
                      <div className="text-sm font-bold text-slate-900">
                        ₹{profileDoctor.consultationFee}
                      </div>
                      <div className="text-[11px] text-slate-500">Consultation Fee</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                      <Clock className="w-4 h-4 text-teal-600 mx-auto mb-1" />
                      <div className="text-sm font-bold text-slate-900">
                        {profileDoctor.consultationDurationMins} mins
                      </div>
                      <div className="text-[11px] text-slate-500">Slot Duration</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      <span>About Specialist</span>
                    </h4>
                    <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200/60">
                      {profileDoctor.bio || 'Experienced hospital specialist.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                      <span className="text-slate-500">Medical License</span>
                      <span className="font-mono font-bold text-slate-800">
                    {profileDoctor.licenseNumber}
                  </span>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> Clinic Phone
                  </span>
                      <span className="font-semibold text-slate-800">
                    {profileDoctor.phone || 'N/A'}
                  </span>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-between">
                  <button
                      onClick={() => {
                        handleSelectDoctor(profileDoctor);
                        setActiveTab('book');
                        setProfileDoctor(null);
                      }}
                      className="px-4 py-2 text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white rounded-xl transition cursor-pointer"
                  >
                    Book Slot with {profileDoctor.fullName}
                  </button>
                  <button
                      onClick={() => setProfileDoctor(null)}
                      className="px-4 py-2 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
        )}
      </div>
  );
}