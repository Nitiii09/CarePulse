import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import {
  Activity,
  LogOut,
  UserCircle,
  X,
  BadgeCheck,
  Award,
  IndianRupee,
  Clock,
  Phone,
  Calendar,
  Droplet,
  FileText,
  Pencil,
  Check,
  ShieldCheck,
} from 'lucide-react';

export default function Navbar() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const [profileOpen, setProfileOpen] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  const handleOpenProfile = async () => {
    setProfileOpen(true);
    setEditing(false);
    setSaveMsg('');
    setLoadingProfile(true);
    try {
      const res = await axiosClient.get('/profile/me');
      setProfileData(res.data);
      setEditForm(res.data);
    } catch (err) {
      console.error('Failed to load profile', err);
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveMsg('');
    try {
      const res = await axiosClient.put('/profile/me', editForm);
      setProfileData(res.data);
      setEditing(false);
      setSaveMsg('Profile updated successfully!');
    } catch (err) {
      setSaveMsg(err.response?.data?.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-teal-600 text-white p-2 rounded-lg">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Care<span className="text-teal-600">Pulse</span>
                </span>
              <span className="hidden sm:inline-block ml-2 text-xs font-medium text-slate-400">
                Hospital Appointment System
              </span>
            </div>
          </div>

          {user && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleOpenProfile}
                title="View & Edit Profile"
                className="flex items-center gap-2 text-sm text-slate-700 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-teal-400 hover:bg-teal-50/40 transition cursor-pointer"
              >
                <UserCircle className="w-5 h-5 text-teal-600" />
                <span className="hidden md:inline font-medium">{user.email}</span>
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                  {user.role}
                </span>
              </button>

              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* MY PROFILE MODAL */}
      {profileOpen && (
        <div
          onClick={() => setProfileOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-xl overflow-hidden"
          >
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCircle className="w-5 h-5 text-teal-400" />
                <h3 className="font-bold text-base">My Profile</h3>
              </div>
              <div className="flex items-center gap-2">
                {!loadingProfile && profileData && !editing && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(true);
                      setSaveMsg('');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white transition cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                )}
                <button
                  onClick={() => setProfileOpen(false)}
                  className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 max-h-[75vh] overflow-y-auto">
              {saveMsg && (
                <div className="mb-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                  {saveMsg}
                </div>
              )}

              {loadingProfile || !profileData ? (
                <p className="text-sm text-slate-500 text-center py-6">Loading profile...</p>
              ) : editing ? (
                /* EDIT FORM */
                <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
                  {profileData.role !== 'ADMIN' && (
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Full Name</label>
                      <input
                        required
                        value={editForm.fullName || ''}
                        onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                      />
                    </div>
                  )}

                  {profileData.role !== 'ADMIN' && (
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Phone</label>
                      <input
                        required
                        value={editForm.phone || ''}
                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                      />
                    </div>
                  )}

                  {profileData.role === 'DOCTOR' && (
                    <>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block font-semibold text-slate-600 mb-1">
                            License No.
                          </label>
                          <input
                            required
                            value={editForm.licenseNumber || ''}
                            onChange={(e) =>
                              setEditForm({ ...editForm, licenseNumber: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-mono"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-600 mb-1">
                            Experience (Yrs)
                          </label>
                          <input
                            type="number"
                            min={0}
                            required
                            value={editForm.experienceYears ?? 0}
                            onChange={(e) =>
                              setEditForm({ ...editForm, experienceYears: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5">
                        <div>
                          <label className="block font-semibold text-slate-600 mb-1">
                            Slot (Mins)
                          </label>
                          <input
                            type="number"
                            min={5}
                            required
                            value={editForm.consultationDurationMins ?? 30}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                consultationDurationMins: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-600 mb-1">
                            Buffer (Mins)
                          </label>
                          <input
                            type="number"
                            min={0}
                            required
                            value={editForm.bufferTimeMins ?? 5}
                            onChange={(e) =>
                              setEditForm({ ...editForm, bufferTimeMins: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-600 mb-1">
                            Fee (₹)
                          </label>
                          <input
                            type="number"
                            min={0}
                            required
                            value={editForm.consultationFee ?? 0}
                            onChange={(e) =>
                              setEditForm({ ...editForm, consultationFee: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-600 mb-1">
                          Clinical Bio
                        </label>
                        <textarea
                          rows={3}
                          value={editForm.bio || ''}
                          onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                        />
                      </div>
                    </>
                  )}

                  {profileData.role === 'PATIENT' && (
                    <>
                      <div>
                        <label className="block font-semibold text-slate-600 mb-1">
                          Date of Birth
                        </label>
                        <input
                          type="date"
                          value={editForm.dateOfBirth || ''}
                          onChange={(e) =>
                            setEditForm({ ...editForm, dateOfBirth: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block font-semibold text-slate-600 mb-1">Gender</label>
                          <select
                            value={editForm.gender || 'MALE'}
                            onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                          >
                            <option value="MALE">Male</option>
                            <option value="FEMALE">Female</option>
                            <option value="OTHER">Other</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-600 mb-1">
                            Blood Group
                          </label>
                          <select
                            value={editForm.bloodGroup || 'O+'}
                            onChange={(e) =>
                              setEditForm({ ...editForm, bloodGroup: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                          >
                            {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                              <option key={bg} value={bg}>
                                {bg}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </>
                  )}

                  {profileData.role === 'ADMIN' && (
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Admin Email</label>
                      <input
                        type="email"
                        required
                        value={editForm.email || ''}
                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="px-3.5 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white rounded-xl cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </div>
                </form>
              ) : (
                /* VIEW MODE */
                <div className="space-y-4">
                  <div className="pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <h4 className="text-lg font-bold text-slate-900">{profileData.fullName}</h4>
                      <BadgeCheck className="w-4 h-4 text-teal-600" />
                    </div>
                    <p className="text-xs text-slate-500">{profileData.email}</p>
                    <span className="inline-block mt-1.5 px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                      {profileData.role}
                    </span>
                  </div>

                  {profileData.role === 'DOCTOR' && (
                    <div className="space-y-3 text-xs">
                      <div className="p-3 rounded-xl bg-teal-50/60 border border-teal-100">
                        <div className="font-bold text-teal-900 text-sm">
                          {profileData.specializationName}
                        </div>
                        <div className="text-teal-700">{profileData.departmentName}</div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="p-2.5 rounded-xl border border-slate-200">
                          <span className="text-slate-400 block">License No.</span>
                          <span className="font-mono font-bold text-slate-800">
                            {profileData.licenseNumber}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl border border-slate-200">
                          <span className="text-slate-400 block">Phone</span>
                          <span className="font-semibold text-slate-800 flex items-center gap-1">
                            <Phone className="w-3 h-3 text-teal-600" /> {profileData.phone}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl border border-slate-200">
                          <span className="text-slate-400 block">Experience</span>
                          <span className="font-semibold text-slate-800 flex items-center gap-1">
                            <Award className="w-3 h-3 text-teal-600" /> {profileData.experienceYears} Years
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl border border-slate-200">
                          <span className="text-slate-400 block">Consultation Fee</span>
                          <span className="font-semibold text-slate-800 flex items-center">
                            <IndianRupee className="w-3 h-3 text-teal-600" /> {profileData.consultationFee}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl border border-slate-200 col-span-2 flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-teal-600" /> Slot / Buffer Timing
                          </span>
                          <span className="font-semibold text-slate-800">
                            {profileData.consultationDurationMins} mins + {profileData.bufferTimeMins} mins buffer
                          </span>
                        </div>
                      </div>

                      {profileData.bio && (
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                          <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] flex items-center gap-1 mb-1">
                            <FileText className="w-3 h-3" /> Bio
                          </span>
                          <p className="text-slate-700 leading-relaxed">{profileData.bio}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {profileData.role === 'PATIENT' && (
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="p-3 rounded-xl border border-slate-200">
                        <span className="text-slate-400 block">Phone</span>
                        <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                          <Phone className="w-3.5 h-3.5 text-teal-600" /> {profileData.phone}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl border border-slate-200">
                        <span className="text-slate-400 block">Date of Birth</span>
                        <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3.5 h-3.5 text-teal-600" /> {profileData.dateOfBirth}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl border border-slate-200">
                        <span className="text-slate-400 block">Gender</span>
                        <span className="font-semibold text-slate-800 mt-0.5 block">
                          {profileData.gender}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl border border-slate-200">
                        <span className="text-slate-400 block">Blood Group</span>
                        <span className="font-bold text-rose-600 flex items-center gap-1 mt-0.5">
                          <Droplet className="w-3.5 h-3.5" /> {profileData.bloodGroup || 'N/A'}
                        </span>
                      </div>
                    </div>
                  )}

                  {profileData.role === 'ADMIN' && (
                    <div className="space-y-3 text-xs">
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
                        <ShieldCheck className="w-5 h-5 text-teal-600 shrink-0" />
                        <div>
                          <div className="font-bold text-slate-900">
                            {profileData.departmentName}
                          </div>
                          <div className="text-slate-500">
                            Full system access for onboarding, catalog &amp; appointments
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5 text-center">
                        <div className="p-3 rounded-xl border border-slate-200">
                          <div className="text-lg font-bold text-slate-900">
                            {profileData.totalDoctors}
                          </div>
                          <div className="text-slate-500">Registered Doctors</div>
                        </div>
                        <div className="p-3 rounded-xl border border-slate-200">
                          <div className="text-lg font-bold text-slate-900">
                            {profileData.totalPatients}
                          </div>
                          <div className="text-slate-500">Registered Patients</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setProfileOpen(false)}
                className="px-4 py-1.5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}