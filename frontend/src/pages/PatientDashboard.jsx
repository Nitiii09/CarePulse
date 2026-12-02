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
} from 'lucide-react';

export default function PatientDashboard() {
  const [activeTab, setActiveTab] = useState('book'); // 'book' | 'appointments'

  // Catalog & Doctors State
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);

  // Doctor Profile Modal State
  const [profileDoctor, setProfileDoctor] = useState(null);

  // Slot Picker & Available Dates State
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [availableDates, setAvailableDates] = useState([]);
  const [loadingDates, setLoadingDates] = useState(false);
  const [selectedDate, setSelectedDate] = useState('2026-12-02');
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [symptoms, setSymptoms] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  // Patient Appointments State
  const [appointments, setAppointments] = useState([]);
  const [loadingAppointments, setLoadingAppointments] = useState(false);

  // Feedback Banners
  const [banner, setBanner] = useState({ type: '', text: '' });

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner({ type: '', text: '' }), 5000);
  };

  useEffect(() => {
    fetchDepartments();
    fetchDoctors('');
    fetchMyAppointments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await axiosClient.get('/public/departments');
      setDepartments(res.data);
    } catch (err) {
      console.error('Failed to load departments', err);
    }
  };

  const fetchDoctors = async (deptId) => {
    setLoadingDoctors(true);
    try {
      const query = deptId ? `?departmentId=${deptId}` : '';
      const res = await axiosClient.get(`/public/doctors${query}`);
      setDoctors(res.data);
    } catch (err) {
      console.error('Failed to load doctors', err);
    } finally {
      setLoadingDoctors(false);
    }
  };

  const handleDepartmentChange = (deptId) => {
    setSelectedDept(deptId);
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
      setSlots(res.data);
    } catch (err) {
      setSlots([]);
      showBanner('error', err.response?.data?.message || 'Unable to fetch slots for this date');
    } finally {
      setLoadingSlots(false);
    }
  };

  const fetchDoctorAvailableDates = async (doctorId) => {
    setLoadingDates(true);
    try {
      const res = await axiosClient.get(`/public/doctors/${doctorId}/available-dates`);
      setAvailableDates(res.data);
      if (res.data.length > 0) {
        const firstDate = res.data[0].date;
        setSelectedDate(firstDate);
        fetchAvailableSlots(doctorId, firstDate);
      } else {
        fetchAvailableSlots(doctorId, selectedDate);
      }
    } catch (err) {
      setAvailableDates([]);
      fetchAvailableSlots(doctorId, selectedDate);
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

  const fetchMyAppointments = async () => {
    setLoadingAppointments(true);
    try {
      const res = await axiosClient.get('/patient/appointments');
      setAppointments(res.data);
    } catch (err) {
      console.error('Failed to load appointments', err);
    } finally {
      setLoadingAppointments(false);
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

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Top Header & Navigation Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Patient Appointment Portal</h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Find specialists, check live slot availability, and manage your visits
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
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <Search className="w-4 h-4 text-teal-600" />
                  <span>Filter by Department</span>
                </div>
                <select
                  value={selectedDept}
                  onChange={(e) => handleDepartmentChange(e.target.value)}
                  className="sm:w-64 px-3.5 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  <option value="">All Departments</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              {loadingDoctors ? (
                <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
                  Loading doctors...
                </div>
              ) : doctors.length === 0 ? (
                <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
                  No doctors found for this department.
                </div>
              ) : (
                <div className="space-y-4">
                  {doctors.map((doc) => {
                    const isSelected = selectedDoctor?.id === doc.id;
                    return (
                      <div
                        key={doc.id}
                        onClick={() => handleSelectDoctor(doc)}
                        className={`bg-white p-5 rounded-2xl border transition cursor-pointer ${
                          isSelected
                            ? 'border-teal-600 ring-2 ring-teal-500/20 shadow-sm'
                            : 'border-slate-200 hover:border-teal-300 shadow-xs'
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
                              onClick={(e) => {
                                e.stopPropagation();
                                setProfileDoctor(doc);
                              }}
                              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700 hover:border-teal-400 hover:bg-teal-50/40 transition cursor-pointer inline-flex items-center gap-1"
                            >
                              <User className="w-3.5 h-3.5 text-teal-600" />
                              <span>View Profile</span>
                            </button>

                            <button
                              type="button"
                              className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition cursor-pointer ${
                                isSelected
                                  ? 'bg-teal-600 text-white'
                                  : 'bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-700'
                              }`}
                            >
                              {isSelected ? 'Selected' : 'View Slots'}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Column: Available Dates Pills + Calendar + Slot Picker */}
            <div className="lg:col-span-5">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs sticky top-24">
                {!selectedDoctor ? (
                  <div className="text-center py-12 px-4">
                    <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-base font-semibold text-slate-800">Select a Doctor</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Click on any doctor card on the left to see all dates when they are available.
                    </p>
                  </div>
                ) : (
                  <div>
                    <div className="pb-4 border-b border-slate-100 flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-teal-600">
                          Booking With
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

                    {/* Upcoming Available Dates Quick-Select Pills */}
                    <div className="mt-4">
                      <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <CalendarCheck className="w-3.5 h-3.5 text-teal-600" />
                        <span>Available Dates</span>
                      </label>

                      {loadingDates ? (
                        <p className="text-xs text-slate-400 py-2">Finding open dates...</p>
                      ) : availableDates.length === 0 ? (
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                          No upcoming slots published by this doctor yet.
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
                                <span>{formatReadableDate(d.date)}</span>
                                <span
                                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                                    isCurrent
                                      ? 'bg-white/20 text-white'
                                      : 'bg-emerald-200/80 text-emerald-900'
                                  }`}
                                >
                                  {d.availableCount}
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
                      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                        Available Time Slots ({selectedDate})
                      </label>

                      {loadingSlots ? (
                        <p className="text-xs text-slate-500 py-4">Checking live availability...</p>
                      ) : slots.length === 0 ? (
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 text-center">
                          No available slots on {selectedDate}. Select one of the green available dates above.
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
                            value={symptoms}
                            onChange={(e) => setSymptoms(e.target.value)}
                            placeholder="Briefly describe your symptoms..."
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
              appointments.map((app) => (
                <div
                  key={app.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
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
                    </div>

                    <h3 className="text-lg font-bold text-slate-900">
                      {app.doctorName}{' '}
                      <span className="text-sm font-normal text-slate-500">
                        ({app.departmentName} • {app.specializationName})
                      </span>
                    </h3>

                    <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-teal-600" />
                        {app.slotDate}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-teal-600" />
                        {formatTime(app.startTime)} - {formatTime(app.endTime)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-slate-800">
                        <IndianRupee className="w-3.5 h-3.5 text-teal-600" />
                        {app.consultationFee}
                      </span>
                    </div>

                    {app.symptoms && (
                      <p className="text-xs text-slate-600 pt-1">
                        <span className="font-semibold">Symptoms:</span> {app.symptoms}
                      </p>
                    )}

                    {app.doctorNotes && (
                      <div className="mt-2 p-3 rounded-xl bg-sky-50/70 border border-sky-100 text-xs text-sky-900 flex items-start gap-2">
                        <FileText className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold">Doctor Notes: </span>
                          {app.doctorNotes}
                        </div>
                      </div>
                    )}
                  </div>

                  {app.status === 'CONFIRMED' && (
                    <button
                      onClick={() => handleCancelAppointment(app.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition cursor-pointer self-start md:self-center"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Cancel Booking</span>
                    </button>
                  )}
                </div>
              ))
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