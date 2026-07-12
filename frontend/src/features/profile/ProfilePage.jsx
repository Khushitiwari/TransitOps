import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Camera, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

import PageHeader from '../../components/layout/PageHeader.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import { useAuthStore } from '../../store/authStore.js';
import { getMe, updateProfile, uploadAvatar, changePassword } from '../../api/auth.js';
import { getErrorMessage } from '../../api/client.js';
import { ROLE_LABELS } from '../../utils/constants.js';
import { formatDate, getInitials, getAvatarUrl } from '../../utils/format.js';
import { text, bg } from '../../utils/theme.js';

const profileSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  contactNumber: z.string().optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Required'),
  newPassword: z.string().min(8).regex(/\d/, 'Must contain a number'),
  confirmPassword: z.string().min(1, 'Required'),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const fileRef = useRef(null);

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name || '', contactNumber: user?.contactNumber || '' },
  });

  const passwordForm = useForm({ resolver: zodResolver(passwordSchema) });

  useEffect(() => {
    getMe().then((data) => updateUser(data)).catch(() => {});
  }, [updateUser]);

  useEffect(() => {
    if (user) {
      profileForm.reset({ name: user.name, contactNumber: user.contactNumber || '' });
    }
  }, [user?.id, user?.name, user?.contactNumber]);

  const avatarSrc = avatarPreview || getAvatarUrl(user?.avatarUrl);

  const handleAvatarSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      toast.error('Only JPG and PNG files are allowed');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2MB');
      return;
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSaveProfile = async (data) => {
    setSaving(true);
    try {
      if (avatarFile) {
        setUploadingAvatar(true);
        const fd = new FormData();
        fd.append('avatar', avatarFile);
        const updated = await uploadAvatar(fd);
        updateUser(updated);
        setAvatarFile(null);
      }
      const updated = await updateProfile(data);
      updateUser(updated);
      toast.success('Profile updated');
      setEditing(false);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
      setUploadingAvatar(false);
    }
  };

  const handlePasswordChange = async (data) => {
    setChangingPassword(true);
    try {
      await changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success('Password updated');
      passwordForm.reset();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setChangingPassword(false);
    }
  };

  if (!user) return null;

  return (
    <div>
      <PageHeader
        title="Profile"
        subtitle="Manage your account settings"
        actionLabel={editing ? 'Cancel' : 'Edit Profile'}
        onAction={() => {
          if (editing) {
            profileForm.reset({ name: user.name, contactNumber: user.contactNumber || '' });
            setAvatarPreview(null);
            setAvatarFile(null);
          }
          setEditing(!editing);
        }}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <div className={`flex h-24 w-24 items-center justify-center overflow-hidden rounded-full ${bg.muted}`}>
                {uploadingAvatar ? (
                  <Loader2 className="animate-spin text-emerald-600" size={28} />
                ) : avatarSrc ? (
                  <img src={avatarSrc} alt={user.name} className="h-full w-full object-cover" />
                ) : (
                  <span className={`text-2xl font-bold ${text.secondary}`}>{getInitials(user.name)}</span>
                )}
              </div>
              {editing && (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md hover:bg-emerald-700"
                >
                  <Camera size={14} />
                </button>
              )}
              <input ref={fileRef} type="file" accept="image/jpeg,image/png" className="hidden" onChange={handleAvatarSelect} />
            </div>
            <h3 className={`mt-4 text-lg font-semibold ${text.primary}`}>{user.name}</h3>
            <p className={`text-sm ${text.muted}`}>{user.email}</p>
            <span className="mt-2 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
              {ROLE_LABELS[user.role]}
            </span>
            <p className={`mt-3 text-xs ${text.subtle}`}>Member since {formatDate(user.createdAt)}</p>
          </div>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <h3 className={`mb-4 font-semibold ${text.primary}`}>Account Details</h3>
            {editing ? (
              <form onSubmit={profileForm.handleSubmit(handleSaveProfile)} className="space-y-4">
                <Input label="Name" error={profileForm.formState.errors.name?.message} {...profileForm.register('name')} />
                <Input label="Email" value={user.email} disabled className="opacity-70" />
                <Input label="Contact Number" error={profileForm.formState.errors.contactNumber?.message} {...profileForm.register('contactNumber')} />
                <Button type="submit" loading={saving}>Save Changes</Button>
              </form>
            ) : (
              <dl className="grid gap-4 sm:grid-cols-2">
                <div><dt className={`text-xs ${text.muted}`}>Name</dt><dd className={`font-medium ${text.primary}`}>{user.name}</dd></div>
                <div><dt className={`text-xs ${text.muted}`}>Email</dt><dd className={`font-medium ${text.primary}`}>{user.email}</dd></div>
                <div><dt className={`text-xs ${text.muted}`}>Contact</dt><dd className={`font-medium ${text.primary}`}>{user.contactNumber || '—'}</dd></div>
                <div><dt className={`text-xs ${text.muted}`}>Role</dt><dd className={`font-medium ${text.primary}`}>{ROLE_LABELS[user.role]}</dd></div>
              </dl>
            )}
          </Card>

          <Card>
            <h3 className={`mb-4 font-semibold ${text.primary}`}>Change Password</h3>
            <form onSubmit={passwordForm.handleSubmit(handlePasswordChange)} className="space-y-4">
              <Input label="Current Password" type="password" error={passwordForm.formState.errors.currentPassword?.message} {...passwordForm.register('currentPassword')} />
              <Input label="New Password" type="password" error={passwordForm.formState.errors.newPassword?.message} {...passwordForm.register('newPassword')} />
              <Input label="Confirm New Password" type="password" error={passwordForm.formState.errors.confirmPassword?.message} {...passwordForm.register('confirmPassword')} />
              <Button type="submit" variant="secondary" loading={changingPassword}>Update Password</Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
