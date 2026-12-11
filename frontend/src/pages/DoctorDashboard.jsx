import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import Navbar from '../components/Navbar';
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Plus,
  Sparkles,
  User,
  ClipboardCheck,
  X,
  Phone,
  Droplet,
  Mail,
} from 'lucide-react';

const DAYS_OF_WEEK = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
];

const getTodayISO = (offsetDays = 0) => {
  const dt = new Date();
  dt.setDate(dt.getDate() + offsetDays);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export default function DoctorDashboard() {
  const [activeTab, setActiveTab] = useState('appointments'); // 'appointments' | 'schedule'

  // Appointments & Patients State
  const [appointments, setAppointments] = useState([]);
  const [patientsMap, setPatientsMap] = useState({});
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [loadingAppointments, setLoadingAppointments] = useState(true);
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [doctorNotes, setDoctorNotes] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);

  // Weekly Schedules State
  const [schedules, setSchedules] = useState([]);
  const [loadingSchedules, setLoadingSchedules] = useState(true);
  const [scheduleForm, setScheduleForm] = useState({
    dayOfWeek: 'TUESDAY',
    startTime: '09:00',
    endTime: '12:00',
  });
  const [addingSchedule, setAddingSchedule] = useState(false);

  // Slot Generator State (defaults to today -> +7 days)
  const [slotForm, setSlotForm] = useState({
    startDate: getTodayISO(0),
    endDate: getTodayISO(7),
  });
  const [generatingSlots, setGeneratingSlots] = useState(false);
  const [generatedPreview, setGeneratedPreview] = useState([]);

  // Banner Feedback
  const [banner, setBanner] = useState({ type: '', text: '' });

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner({ type: '', text: '' }), 5000);
  };

  const fetchAppointments = async () => {
    setLoadingAppointments(true);
    try {
      const res = await axiosClient.get('/doctor/appointments');
      setAppointments(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to load doctor appointments', err);
    } finally {
      setLoadingAppointments(false);
    }
  };

  const fetchSchedules = async () => {
    setLoadingSchedules(true);
    try {
      const res = await axiosClient.get('/doctor/schedules');
      setSchedules(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to load schedules', err);
    } finally {
      setLoadingSchedules(false);
    }
  };

  useEffect(() => {
    let active = true;
    const initLoad = async () => {
      try {
        const [appRes, schedRes, patRes] = await Promise.allSettled([
          axiosClient.get('/doctor/appointments'),
          axiosClient.get('/doctor/schedules'),
          axiosClient.get('/profile/patients'),
        ]);

        if (!active) return;

        if (appRes.status === 'fulfilled') {
          setAppointments(Array.isArray(appRes.value.data) ? appRes.value.data : []);
        }

        if (schedRes.status === 'fulfilled') {
          setSchedules(Array.isArray(schedRes.value.data) ? schedRes.value.data : []);
        }

        if (patRes.status === 'fulfilled') {
          const map = {};
          patRes.value.data.forEach((p) => {
            map[p.patientId] = p;
          });
          setPatientsMap(map);
        }
      } finally {
        if (active) {
          setLoadingAppointments(false);
          setLoadingSchedules(false);
        }
      }
    };

    initLoad();
    return () => {
      active = false;
    };
  }, []);

  const handleCompleteAppointment = async (e, appointmentId) => {
    e.preventDefault();
    if (!doctorNotes.trim()) return;
    setSubmittingNote(true);

    try {
      await axiosClient.patch(`/doctor/appointments/${appointmentId}/complete`, {
        doctorNotes: doctorNotes.trim(),
      });
      showBanner('success', 'Consultation marked as COMPLETED and recommendation saved.');
      setActiveNoteId(null);
      setDoctorNotes('');
      fetchAppointments();
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to complete consultation.');
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleAddSchedule = async (e) => {
    e.preventDefault();
    setAddingSchedule(true);

    try {
      await axiosClient.post('/doctor/schedules', scheduleForm);
      showBanner('success', `Weekly shift added for ${scheduleForm.dayOfWeek}.`);
      fetchSchedules();
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Could not add shift. Check for overlap.');
    } finally {
      setAddingSchedule(false);
    }
  };

  const handleGenerateSlots = async (e) => {
    e.preventDefault();
    setGeneratingSlots(true);
    setGeneratedPreview([]);

    try {
      const res = await axiosClient.post('/doctor/slots/generate', slotForm);
      setGeneratedPreview(res.data);
      if (res.data.length === 0) {
        showBanner(
            'success',
            'No new slots created (either slots already exist for these dates or no weekly shift matches).'
        );
      } else {
        showBanner('success', `Successfully generated ${res.data.length} bookable time slots!`);
      }
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to generate slots.');
    } finally {
      setGeneratingSlots(false);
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

  return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />

        <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          {/* Top Header & Navigation Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Doctor Clinical Dashboard</h1>
              <p className="text-sm text-slate-600 mt-0.5">
                Manage patient consultations, weekly shifts, and automated time-slot generation
              </p>
            </div>

            <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200 shadow-xs self-start">
              <button
                  onClick={() => {
                    setActiveTab('appointments');
                    fetchAppointments();
                  }}
                  className={`px-4 py-2 text-sm font-semibold rounded-lg transition cursor-pointer flex items-center gap-2 ${
                      activeTab === 'appointments'
                          ? 'bg-teal-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                <span>Patient Appointments</span>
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

              <button
                  onClick={() => {
                    setActiveTab('schedule');
                    fetchSchedules();
                  }}
                  className={`px-4 py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
                      activeTab === 'schedule'
                          ? 'bg-teal-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                Schedule &amp; Slot Generator
              </button>
            </div>
          </div>

          {/* Status Banner */}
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

          {/* TAB 1: PATIENT APPOINTMENTS */}
          {activeTab === 'appointments' && (
              <div className="space-y-4">
                {loadingAppointments ? (
                    <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
                      Loading patient queue...
                    </div>
                ) : appointments.length === 0 ? (
                    <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center">
                      <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                      <h3 className="text-base font-semibold text-slate-800">No Appointments Scheduled</h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Generate slots in the &ldquo;Schedule &amp; Slot Generator&rdquo; tab so patients can book visits.
                      </p>
                    </div>
                ) : (
                    appointments.map((app) => {
                      const patProfile = patientsMap[app.patientId];
                      const bookedAtFormatted = formatBookedTimestamp(
                          app.bookedAt || app.createdAt || app.bookingTime
                      );
                      return (
                          <div
                              key={app.id}
                              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3"
                          >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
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
                                  <User className="w-4 h-4 text-teal-600" />
                                  <h3 className="text-lg font-bold text-slate-900">{app.patientName}</h3>
                                  {patProfile && (
                                      <button
                                          type="button"
                                          onClick={() => setSelectedPatient(patProfile)}
                                          className="text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 px-2.5 py-0.5 rounded-lg border border-teal-200 transition cursor-pointer"
                                      >
                                        View Patient Profile
                                      </button>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-teal-600" />
                            {app.slotDate}
                          </span>
                                  <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-teal-600" />
                                    {formatTime(app.startTime)} - {formatTime(app.endTime)}
                          </span>
                                </div>

                                {app.symptoms && (
                                    <p className="text-xs text-slate-700 pt-1">
                                      <span className="font-semibold text-slate-900">Patient Reason / Symptoms:</span>{' '}
                                      {app.symptoms}
                                    </p>
                                )}
                              </div>

                              {app.status === 'CONFIRMED' && activeNoteId !== app.id && (
                                  <button
                                      onClick={() => {
                                        setActiveNoteId(app.id);
                                        setDoctorNotes('');
                                      }}
                                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-xs transition cursor-pointer self-start md:self-center"
                                  >
                                    <ClipboardCheck className="w-4 h-4" />
                                    <span>Complete Consultation</span>
                                  </button>
                              )}
                            </div>

                            {activeNoteId === app.id && (
                                <form
                                    onSubmit={(e) => handleCompleteAppointment(e, app.id)}
                                    className="pt-3 border-t border-slate-100 space-y-3"
                                >
                                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Doctor&apos;s Recommendation &amp; Prescription Advice
                                  </label>
                                  <textarea
                                      rows={3}
                                      required
                                      value={doctorNotes}
                                      onChange={(e) => setDoctorNotes(e.target.value)}
                                      placeholder="Enter diagnosis, recommended medicines, tests, or follow-up instructions..."
                                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                                  />
                                  <div className="flex items-center gap-2.5">
                                    <button
                                        type="submit"
                                        disabled={submittingNote}
                                        className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-60 rounded-xl transition cursor-pointer"
                                    >
                                      {submittingNote ? 'Saving...' : 'Save Recommendation & Mark Completed'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                          setActiveNoteId(null);
                                          setDoctorNotes('');
                                        }}
                                        className="px-3.5 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </form>
                            )}

                            {app.doctorNotes && (
                                <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-100 text-xs text-sky-900 flex items-start gap-2">
                                  <FileText className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                                  <div>
                                    <span className="font-semibold">Doctor&apos;s Recommendation: </span>
                                    {app.doctorNotes}
                                  </div>
                                </div>
                            )}
                          </div>
                      );
                    })
                )}
              </div>
          )}

          {/* TAB 2: WEEKLY SCHEDULE & SLOT GENERATOR */}
          {activeTab === 'schedule' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 space-y-5">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                    <h2 className="text-base font-bold text-slate-900 mb-1">
                      Add Weekly Availability Shift
                    </h2>
                    <p className="text-xs text-slate-500 mb-4">
                      Define recurring weekly hours. Slots are split automatically by your consultation duration &amp; buffer.
                    </p>

                    <form onSubmit={handleAddSchedule} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                          Day of Week
                        </label>
                        <select
                            value={scheduleForm.dayOfWeek}
                            onChange={(e) =>
                                setScheduleForm({ ...scheduleForm, dayOfWeek: e.target.value })
                            }
                            className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                        >
                          {DAYS_OF_WEEK.map((day) => (
                              <option key={day} value={day}>
                                {day}
                              </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                            Start Time
                          </label>
                          <input
                              type="time"
                              required
                              value={scheduleForm.startTime}
                              onChange={(e) =>
                                  setScheduleForm({ ...scheduleForm, startTime: e.target.value })
                              }
                              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                            End Time
                          </label>
                          <input
                              type="time"
                              required
                              value={scheduleForm.endTime}
                              onChange={(e) =>
                                  setScheduleForm({ ...scheduleForm, endTime: e.target.value })
                              }
                              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      <button
                          type="submit"
                          disabled={addingSchedule}
                          className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{addingSchedule ? 'Saving Shift...' : 'Add Weekly Shift'}</span>
                      </button>
                    </form>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                    <h3 className="text-sm font-bold text-slate-900 mb-3">Active Weekly Shifts</h3>
                    {loadingSchedules ? (
                        <p className="text-xs text-slate-500">Loading shifts...</p>
                    ) : schedules.length === 0 ? (
                        <p className="text-xs text-slate-500">No weekly shifts configured yet.</p>
                    ) : (
                        <div className="space-y-2.5">
                          {schedules.map((s) => (
                              <div
                                  key={s.id}
                                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-sm"
                              >
                                <span className="font-semibold text-slate-800">{s.dayOfWeek}</span>
                                <span className="text-xs font-mono font-semibold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-100">
                          {formatTime(s.startTime)} - {formatTime(s.endTime)}
                        </span>
                              </div>
                          ))}
                        </div>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-5">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                    <div className="flex items-center gap-2 mb-1">
                      <Sparkles className="w-5 h-5 text-teal-600" />
                      <h2 className="text-base font-bold text-slate-900">Smart Slot Generator</h2>
                    </div>
                    <p className="text-xs text-slate-500 mb-4">
                      Select a date range to automatically publish bookable slots based on your active weekly shifts.
                    </p>

                    <form onSubmit={handleGenerateSlots} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                            Start Date
                          </label>
                          <input
                              type="date"
                              required
                              value={slotForm.startDate}
                              onChange={(e) => setSlotForm({ ...slotForm, startDate: e.target.value })}
                              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                            End Date
                          </label>
                          <input
                              type="date"
                              required
                              value={slotForm.endDate}
                              onChange={(e) => setSlotForm({ ...slotForm, endDate: e.target.value })}
                              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      <button
                          type="submit"
                          disabled={generatingSlots}
                          className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-xs transition cursor-pointer"
                      >
                        {generatingSlots ? 'Generating Slots...' : 'Generate Bookable Slots'}
                      </button>
                    </form>

                    {generatedPreview.length > 0 && (
                        <div className="mt-5 pt-4 border-t border-slate-100">
                          <p className="text-xs font-semibold text-slate-700 mb-2.5">
                            Newly Created Slots ({generatedPreview.length}):
                          </p>
                          <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                            {generatedPreview.map((slot) => (
                                <div
                                    key={slot.id}
                                    className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-200/70"
                                >
                                  <span className="font-semibold text-slate-800">{slot.slotDate}</span>
                                  <span className="font-mono text-emerald-800 font-semibold">
                            {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                          </span>
                                </div>
                            ))}
                          </div>
                        </div>
                    )}
                  </div>
                </div>
              </div>
          )}
        </main>

        {/* PATIENT CLINICAL PROFILE MODAL (FOR DOCTOR VIEW) */}
        {selectedPatient && (
            <div
                onClick={() => setSelectedPatient(null)}
                className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
            >
              <div
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-xl overflow-hidden"
              >
                <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <User className="w-5 h-5 text-teal-400" />
                    <h3 className="font-bold text-base">Patient Medical Profile</h3>
                  </div>
                  <button
                      onClick={() => setSelectedPatient(null)}
                      className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-6 space-y-4">
                  <div className="pb-3 border-b border-slate-100">
                    <h4 className="text-lg font-bold text-slate-900">{selectedPatient.fullName}</h4>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <Mail className="w-3.5 h-3.5 text-teal-600" /> {selectedPatient.email}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 block">Phone</span>
                      <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                    <Phone className="w-3.5 h-3.5 text-teal-600" /> {selectedPatient.phone}
                  </span>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 block">Date of Birth</span>
                      <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3.5 h-3.5 text-teal-600" /> {selectedPatient.dateOfBirth}
                  </span>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 block">Gender</span>
                      <span className="font-semibold text-slate-800 mt-0.5 block">
                    {selectedPatient.gender}
                  </span>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 block">Blood Group</span>
                      <span className="font-bold text-rose-600 flex items-center gap-1 mt-0.5">
                    <Droplet className="w-3.5 h-3.5" /> {selectedPatient.bloodGroup || 'N/A'}
                  </span>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
                  <button
                      onClick={() => setSelectedPatient(null)}
                      className="px-4 py-1.5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition cursor-pointer"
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