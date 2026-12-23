import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import Navbar from '../components/Navbar';
import {
  Building2,
  Plus,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  Clock,
  IndianRupee,
  X,
  Phone,
  Award,
  BadgeCheck,
  FileText,
  Calendar,
  User,
  Droplet,
  Mail,
} from 'lucide-react';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('appointments'); // 'appointments' | 'doctors' | 'patients' | 'catalog'

  // Data States
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [specializations, setSpecializations] = useState([]);

  // Selected Detail Modals
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedDepartment, setSelectedDepartment] = useState(null);

  // Catalog Forms
  const [deptForm, setDeptForm] = useState({ name: '', description: '' });
  const [specForm, setSpecForm] = useState({ name: '', description: '', departmentId: '' });

  // Doctor Onboarding Form
  const [docForm, setDocForm] = useState({
    fullName: '',
    email: '',
    password: '',
    licenseNumber: '',
    phone: '',
    experienceYears: 5,
    bio: '',
    consultationDurationMins: 30,
    bufferTimeMins: 5,
    consultationFee: 1000,
    departmentId: '',
    specializationId: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState({ type: '', text: '' });

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner({ type: '', text: '' }), 5000);
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const [appRes, docRes, patRes, deptRes, specRes] = await Promise.all([
        axiosClient.get('/admin/appointments'),
        axiosClient.get('/public/doctors'),
        axiosClient.get('/profile/patients'),
        axiosClient.get('/public/departments'),
        axiosClient.get('/public/specializations'),
      ]);
      setAppointments(appRes.data);
      setDoctors(docRes.data);
      setPatients(patRes.data);
      setDepartments(deptRes.data);
      setSpecializations(specRes.data);
    } catch (err) {
      console.error('Failed to load admin overview data', err);
    }
  };

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axiosClient.post('/admin/departments', deptForm);
      showBanner('success', `Department "${deptForm.name}" created.`);
      setDeptForm({ name: '', description: '' });
      fetchAllData();
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to create department.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateSpecialization = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axiosClient.post('/admin/specializations', {
        ...specForm,
        departmentId: Number(specForm.departmentId),
      });
      showBanner('success', `Specialization "${specForm.name}" added.`);
      setSpecForm({ name: '', description: '', departmentId: '' });
      fetchAllData();
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to add specialization.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOnboardDoctor = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axiosClient.post('/admin/doctors', {
        ...docForm,
        experienceYears: Number(docForm.experienceYears),
        consultationDurationMins: Number(docForm.consultationDurationMins),
        bufferTimeMins: Number(docForm.bufferTimeMins),
        consultationFee: Number(docForm.consultationFee),
        departmentId: Number(docForm.departmentId),
        specializationId: Number(docForm.specializationId),
      });
      showBanner('success', `${docForm.fullName} onboarded successfully!`);
      setDocForm({
        fullName: '',
        email: '',
        password: '',
        licenseNumber: '',
        phone: '',
        experienceYears: 5,
        bio: '',
        consultationDurationMins: 30,
        bufferTimeMins: 5,
        consultationFee: 1000,
        departmentId: '',
        specializationId: '',
      });
      fetchAllData();
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Doctor onboarding failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredSpecializations = specializations.filter(
      (s) => !docForm.departmentId || s.departmentId === Number(docForm.departmentId)
  );

  const formatTime = (timeStr) => (timeStr ? timeStr.slice(0, 5) : '');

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
          {/* Header & Navigation Tabs */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Hospital Admin Portal</h1>
              <p className="text-sm text-slate-600 mt-0.5">
                Manage hospital departments, onboard specialists, and monitor patients &amp; bookings
              </p>
            </div>

            <div className="inline-flex flex-wrap bg-white p-1 rounded-xl border border-slate-200 shadow-xs self-start">
              <button
                  onClick={() => setActiveTab('appointments')}
                  className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
                      activeTab === 'appointments'
                          ? 'bg-teal-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                Appointments ({appointments.length})
              </button>
              <button
                  onClick={() => setActiveTab('doctors')}
                  className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
                      activeTab === 'doctors'
                          ? 'bg-teal-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                Doctors ({doctors.length})
              </button>
              <button
                  onClick={() => setActiveTab('patients')}
                  className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
                      activeTab === 'patients'
                          ? 'bg-teal-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                Patients ({patients.length})
              </button>
              <button
                  onClick={() => setActiveTab('catalog')}
                  className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
                      activeTab === 'catalog'
                          ? 'bg-teal-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                Catalog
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

          {/* TAB 1: ALL HOSPITAL APPOINTMENTS */}
          {activeTab === 'appointments' && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                      <th className="py-3.5 px-4">Ref ID</th>
                      <th className="py-3.5 px-4">Patient</th>
                      <th className="py-3.5 px-4">Doctor &amp; Dept</th>
                      <th className="py-3.5 px-4">Date &amp; Slot</th>
                      <th className="py-3.5 px-4">Fee</th>
                      <th className="py-3.5 px-4">Status</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                    {appointments.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-500">
                            No hospital appointments recorded yet.
                          </td>
                        </tr>
                    ) : (
                        appointments.map((app) => (
                            <tr key={app.id} className="hover:bg-slate-50/70">
                              <td className="py-3.5 px-4 font-mono text-xs font-bold text-slate-800">
                                {app.bookingReference}
                              </td>
                              <td className="py-3.5 px-4 font-medium text-slate-900">
                                {app.patientName}
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-semibold text-slate-900">{app.doctorName}</div>
                                <div className="text-xs text-slate-500">{app.departmentName}</div>
                              </td>
                              <td className="py-3.5 px-4 text-xs text-slate-700">
                                <div className="font-semibold">{app.slotDate}</div>
                                <div>
                                  {formatTime(app.startTime)} - {formatTime(app.endTime)}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 font-semibold text-slate-800">
                                ₹{app.consultationFee}
                              </td>
                              <td className="py-3.5 px-4">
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
                              </td>
                            </tr>
                        ))
                    )}
                    </tbody>
                  </table>
                </div>
              </div>
          )}

          {/* TAB 2: ONBOARD DOCTOR & DIRECTORY */}
          {activeTab === 'doctors' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="flex items-center gap-2 mb-4">
                    <UserPlus className="w-5 h-5 text-teal-600" />
                    <h2 className="text-base font-bold text-slate-900">Onboard New Doctor</h2>
                  </div>

                  <form onSubmit={handleOnboardDoctor} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                          required
                          placeholder="Full Name (e.g. Dr. Kabir Rao)"
                          value={docForm.fullName}
                          onChange={(e) => setDocForm({ ...docForm, fullName: e.target.value })}
                          className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                      <input
                          type="email"
                          required
                          placeholder="Doctor Email"
                          value={docForm.email}
                          onChange={(e) => setDocForm({ ...docForm, email: e.target.value })}
                          className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                          type="password"
                          required
                          minLength={8}
                          placeholder="Temporary Password (min 8 chars)"
                          value={docForm.password}
                          onChange={(e) => setDocForm({ ...docForm, password: e.target.value })}
                          className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                      <input
                          required
                          placeholder="License No. (e.g. MCI-2026-99102)"
                          value={docForm.licenseNumber}
                          onChange={(e) => setDocForm({ ...docForm, licenseNumber: e.target.value })}
                          className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                          required
                          value={docForm.departmentId}
                          onChange={(e) =>
                              setDocForm({ ...docForm, departmentId: e.target.value, specializationId: '' })
                          }
                          className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      >
                        <option value="">Select Department</option>
                        {departments.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                        ))}
                      </select>

                      <select
                          required
                          value={docForm.specializationId}
                          onChange={(e) => setDocForm({ ...docForm, specializationId: e.target.value })}
                          className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      >
                        <option value="">Select Specialization</option>
                        {filteredSpecializations.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Phone
                        </label>
                        <input
                            required
                            value={docForm.phone}
                            onChange={(e) => setDocForm({ ...docForm, phone: e.target.value })}
                            placeholder="9811002233"
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Exp (Yrs)
                        </label>
                        <input
                            type="number"
                            min={0}
                            required
                            value={docForm.experienceYears}
                            onChange={(e) => setDocForm({ ...docForm, experienceYears: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Slot (Mins)
                        </label>
                        <input
                            type="number"
                            min={10}
                            required
                            value={docForm.consultationDurationMins}
                            onChange={(e) =>
                                setDocForm({ ...docForm, consultationDurationMins: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Fee (₹)
                        </label>
                        <input
                            type="number"
                            min={0}
                            required
                            value={docForm.consultationFee}
                            onChange={(e) => setDocForm({ ...docForm, consultationFee: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <textarea
                        rows={2}
                        placeholder="Short clinical bio..."
                        value={docForm.bio}
                        onChange={(e) => setDocForm({ ...docForm, bio: e.target.value })}
                        className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-xs transition cursor-pointer"
                    >
                      {submitting ? 'Onboarding...' : 'Onboard Doctor'}
                    </button>
                  </form>
                </div>

                {/* Active Doctors List */}
                <div className="lg:col-span-6 space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-sm font-bold text-slate-800">Active Hospital Doctors</h3>
                    <span className="text-xs text-slate-400">Use View Profile for details</span>
                  </div>

                  {doctors.map((doc) => (
                      <div
                          key={doc.id}
                          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="w-11 h-11 rounded-xl bg-teal-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                            {getInitials(doc.fullName)}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900">{doc.fullName}</h4>
                            <p className="text-xs font-medium text-teal-700">
                              {doc.specializationName} • {doc.departmentName}
                            </p>
                            <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                              <span>License: {doc.licenseNumber}</span>
                              <span className="inline-flex items-center gap-0.5">
                          <Clock className="w-3 h-3" /> {doc.consultationDurationMins}m
                        </span>
                              <span className="inline-flex items-center font-semibold text-slate-700">
                          <IndianRupee className="w-3 h-3" /> {doc.consultationFee}
                        </span>
                            </div>
                          </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setSelectedDoctor(doc)}
                            className="text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-600 hover:text-white border border-teal-200 hover:border-teal-600 px-3 py-1.5 rounded-lg transition cursor-pointer shrink-0"
                        >
                          View Profile
                        </button>
                      </div>
                  ))}
                </div>
              </div>
          )}

          {/* TAB 3: REGISTERED PATIENTS DIRECTORY */}
          {activeTab === 'patients' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {patients.length === 0 ? (
                    <div className="col-span-full bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
                      No registered patients found.
                    </div>
                ) : (
                    patients.map((pat) => (
                        <div
                            key={pat.patientId}
                            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-start justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-teal-600" />
                              <h4 className="font-bold text-slate-900">{pat.fullName}</h4>
                            </div>
                            <p className="text-xs text-slate-500">{pat.email}</p>
                            <div className="flex items-center gap-3 pt-2 text-xs text-slate-600">
                              <span>{pat.gender}</span>
                              <span className="font-bold text-rose-600">{pat.bloodGroup || 'N/A'}</span>
                              <span>{pat.phone}</span>
                            </div>
                          </div>
                          <button
                              type="button"
                              onClick={() => setSelectedPatient(pat)}
                              className="text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-600 hover:text-white border border-teal-200 hover:border-teal-600 px-3 py-1.5 rounded-lg transition cursor-pointer shrink-0"
                          >
                            Profile
                          </button>
                        </div>
                    ))
                )}
              </div>
          )}

          {/* TAB 4: DEPARTMENTS & SPECIALIZATIONS */}
          {activeTab === 'catalog' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 space-y-5">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                    <div className="flex items-center gap-2 mb-3">
                      <Building2 className="w-5 h-5 text-teal-600" />
                      <h2 className="text-base font-bold text-slate-900">Add Department</h2>
                    </div>
                    <form onSubmit={handleCreateDepartment} className="space-y-3">
                      <input
                          required
                          placeholder="Department Name (e.g. Orthopedics)"
                          value={deptForm.name}
                          onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                          className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                      <input
                          placeholder="Short description"
                          value={deptForm.description}
                          onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                          className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                      <button
                          type="submit"
                          disabled={submitting}
                          className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Create Department</span>
                      </button>
                    </form>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                    <h2 className="text-base font-bold text-slate-900 mb-3">Add Specialization</h2>
                    <form onSubmit={handleCreateSpecialization} className="space-y-3">
                      <select
                          required
                          value={specForm.departmentId}
                          onChange={(e) => setSpecForm({ ...specForm, departmentId: e.target.value })}
                          className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      >
                        <option value="">Select Parent Department</option>
                        {departments.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                        ))}
                      </select>
                      <input
                          required
                          placeholder="Specialization Name (e.g. Sports Medicine)"
                          value={specForm.name}
                          onChange={(e) => setSpecForm({ ...specForm, name: e.target.value })}
                          className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                      <input
                          placeholder="Short description"
                          value={specForm.description}
                          onChange={(e) => setSpecForm({ ...specForm, description: e.target.value })}
                          className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                      <button
                          type="submit"
                          disabled={submitting}
                          className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-xl transition cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Specialization</span>
                      </button>
                    </form>
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-4">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-bold text-slate-900">
                        Hospital Departments ({departments.length})
                      </h3>
                      <span className="text-xs text-slate-400">Use View Details for info</span>
                    </div>
                    <div className="space-y-2.5">
                      {departments.map((d) => {
                        const deptDocsCount = doctors.filter((doc) => doc.departmentId === d.id).length;
                        return (
                            <div
                                key={d.id}
                                className="p-4 rounded-xl bg-slate-50 border border-slate-200/80"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="font-bold text-sm text-slate-900">{d.name}</div>
                                <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-600 bg-white px-2.5 py-0.5 rounded-full border border-slate-200">
                              {deptDocsCount} {deptDocsCount === 1 ? 'Doctor' : 'Doctors'}
                            </span>
                                  <button
                                      type="button"
                                      onClick={() => setSelectedDepartment(d)}
                                      className="text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-600 hover:text-white border border-teal-200 hover:border-teal-600 px-2.5 py-0.5 rounded-lg transition cursor-pointer"
                                  >
                                    View Details
                                  </button>
                                </div>
                              </div>
                              {d.description && (
                                  <div className="text-xs text-slate-500 mt-1">{d.description}</div>
                              )}
                              <div className="flex flex-wrap gap-1.5 mt-2.5">
                                {specializations
                                    .filter((s) => s.departmentId === d.id)
                                    .map((s) => (
                                        <span
                                            key={s.id}
                                            className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 border border-teal-100"
                                        >
                                {s.name}
                              </span>
                                    ))}
                              </div>
                            </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
          )}
        </main>

        {/* DOCTOR PROFILE MODAL */}
        {selectedDoctor && (
            <div
                onClick={() => setSelectedDoctor(null)}
                className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
            >
              <div
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-xl overflow-hidden"
              >
                <div className="bg-gradient-to-r from-teal-600 to-emerald-600 px-6 py-5 text-white flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-xl font-extrabold tracking-wide shrink-0">
                      {getInitials(selectedDoctor.fullName)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-bold">{selectedDoctor.fullName}</h2>
                        <BadgeCheck className="w-5 h-5 text-emerald-200" />
                      </div>
                      <p className="text-sm text-teal-50 font-medium">
                        {selectedDoctor.specializationName}
                      </p>
                      <p className="text-xs text-teal-100 mt-0.5">{selectedDoctor.departmentName}</p>
                    </div>
                  </div>

                  <button
                      onClick={() => setSelectedDoctor(null)}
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
                        {selectedDoctor.experienceYears} Years
                      </div>
                      <div className="text-[11px] text-slate-500">Experience</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                      <IndianRupee className="w-4 h-4 text-teal-600 mx-auto mb-1" />
                      <div className="text-sm font-bold text-slate-900">
                        ₹{selectedDoctor.consultationFee}
                      </div>
                      <div className="text-[11px] text-slate-500">Consultation Fee</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                      <Calendar className="w-4 h-4 text-teal-600 mx-auto mb-1" />
                      <div className="text-sm font-bold text-slate-900">
                        {appointments.filter((a) => a.doctorId === selectedDoctor.id).length}
                      </div>
                      <div className="text-[11px] text-slate-500">Total Bookings</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      <span>Clinical Bio</span>
                    </h4>
                    <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200/60">
                      {selectedDoctor.bio || 'No clinical biography added yet.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                      <span className="text-slate-500">Medical License</span>
                      <span className="font-mono font-bold text-slate-800">
                    {selectedDoctor.licenseNumber}
                  </span>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> Contact
                  </span>
                      <span className="font-semibold text-slate-800">
                    {selectedDoctor.phone || 'N/A'}
                  </span>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                      <span className="text-slate-500">Slot Duration</span>
                      <span className="font-semibold text-slate-800">
                    {selectedDoctor.consultationDurationMins} mins
                  </span>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                      <span className="text-slate-500">Buffer Time</span>
                      <span className="font-semibold text-slate-800">
                    {selectedDoctor.bufferTimeMins ?? 5} mins
                  </span>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
                  <button
                      onClick={() => setSelectedDoctor(null)}
                      className="px-4 py-2 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition cursor-pointer"
                  >
                    Close Profile
                  </button>
                </div>
              </div>
            </div>
        )}

        {/* PATIENT PROFILE MODAL (FOR ADMIN VIEW) */}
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
                    <h3 className="font-bold text-base">Patient Profile</h3>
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

        {/* DEPARTMENT DETAIL MODAL */}
        {selectedDepartment && (
            <div
                onClick={() => setSelectedDepartment(null)}
                className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
            >
              <div
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-xl overflow-hidden"
              >
                <div className="bg-slate-900 px-6 py-5 text-white flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-teal-600 text-white">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">{selectedDepartment.name}</h2>
                      <p className="text-xs text-slate-300 mt-0.5">
                        {selectedDepartment.description || 'Hospital Clinical Department'}
                      </p>
                    </div>
                  </div>

                  <button
                      onClick={() => setSelectedDepartment(null)}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      Specializations Under {selectedDepartment.name}
                    </h4>
                    {specializations.filter((s) => s.departmentId === selectedDepartment.id).length ===
                    0 ? (
                        <p className="text-xs text-slate-500">No specializations added yet.</p>
                    ) : (
                        <div className="space-y-2">
                          {specializations
                              .filter((s) => s.departmentId === selectedDepartment.id)
                              .map((s) => (
                                  <div
                                      key={s.id}
                                      className="p-3 rounded-xl bg-teal-50/60 border border-teal-100"
                                  >
                                    <div className="text-sm font-bold text-teal-900">{s.name}</div>
                                    {s.description && (
                                        <div className="text-xs text-teal-700 mt-0.5">{s.description}</div>
                                    )}
                                  </div>
                              ))}
                        </div>
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      Assigned Specialists
                    </h4>
                    {doctors.filter((doc) => doc.departmentId === selectedDepartment.id).length === 0 ? (
                        <p className="text-xs text-slate-500">
                          No doctors assigned to this department yet.
                        </p>
                    ) : (
                        <div className="space-y-2">
                          {doctors
                              .filter((doc) => doc.departmentId === selectedDepartment.id)
                              .map((doc) => (
                                  <div
                                      key={doc.id}
                                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                                  >
                                    <div>
                                      <div className="text-sm font-bold text-slate-900">{doc.fullName}</div>
                                      <div className="text-xs text-slate-500">
                                        {doc.specializationName} • {doc.experienceYears} yrs exp
                                      </div>
                                    </div>
                                    <span className="text-xs font-bold text-teal-700">
                            ₹{doc.consultationFee}
                          </span>
                                  </div>
                              ))}
                        </div>
                    )}
                  </div>
                </div>

                <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
                  <button
                      onClick={() => setSelectedDepartment(null)}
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