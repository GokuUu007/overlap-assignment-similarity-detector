import { useEffect, useState, type FormEvent } from 'react';
import { UserRound, X } from 'lucide-react';
import type { User } from '@supabase/supabase-js';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  user: User;
  onSave: (fullName: string, newPassword?: string) => Promise<void>;
}

export function ProfileModal({ open, onClose, user, onSave }: ProfileModalProps) {
  const savedName = String(user.user_metadata.full_name ?? '');
  const [fullName, setFullName] = useState(savedName);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setFullName(String(user.user_metadata.full_name ?? ''));
      setNewPassword('');
      setConfirmPassword('');
      setError('');
      setNotice('');
    }
  }, [open, user]);

  if (!open) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      setError('Your name cannot be empty.');
      return;
    }
    if (newPassword && newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await onSave(trimmedName, newPassword || undefined);
      setNewPassword('');
      setConfirmPassword('');
      setNotice('Your profile has been updated.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to update your profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <button
        type="button"
        className="fixed inset-0 bg-[#18181B]/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-label="Close profile"
      />
      <section className="relative z-10 w-full max-w-[460px] max-h-[90vh] overflow-y-auto overlap-scroll rounded-2xl bg-white border border-[#EAEBF2] shadow-2xl p-6 sm:p-7">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close profile"
          className="absolute right-5 top-5 p-2 rounded-lg text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F8] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-11 h-11 rounded-xl bg-[#F3EFFD] text-[#7C5CE6] flex items-center justify-center mb-5">
          <UserRound className="w-5 h-5" />
        </div>
        <h2 id="profile-modal-title" className="text-[21px] font-bold tracking-[-0.02em] text-[#18181B]">
          Your profile
        </h2>
        <p className="mt-1.5 text-[13.5px] text-[#71717A]">
          Manage the profile details connected to your account.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="profile-name" className="block text-[12.5px] font-semibold text-[#3F3F46] mb-2">
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="w-full h-11 rounded-xl border border-[#DFE1EA] bg-white px-3.5 text-[14px] text-[#18181B] outline-none focus:border-[#8B72DE] focus:ring-4 focus:ring-[#7C5CE6]/10"
            />
          </div>
          <div>
            <label htmlFor="profile-email" className="block text-[12.5px] font-semibold text-[#3F3F46] mb-2">
              Email address
            </label>
            <input
              id="profile-email"
              type="email"
              value={user.email ?? ''}
              readOnly
              className="w-full h-11 rounded-xl border border-[#EAEBF2] bg-[#F7F7FA] px-3.5 text-[14px] text-[#71717A]"
            />
            <p className="mt-1.5 text-[11.5px] text-[#9A9AA5]">Email changes are managed through Supabase Auth.</p>
          </div>
          <div className="border-t border-[#EFEFF5] pt-5">
            <div className="text-[13px] font-semibold text-[#27272A] mb-3">Change password</div>
            <div className="space-y-3">
              <input
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="New password (optional)"
                aria-label="New password"
                className="w-full h-11 rounded-xl border border-[#DFE1EA] bg-white px-3.5 text-[14px] text-[#18181B] placeholder:text-[#A1A1AA] outline-none focus:border-[#8B72DE] focus:ring-4 focus:ring-[#7C5CE6]/10"
              />
              {newPassword && (
                <input
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Confirm new password"
                  aria-label="Confirm new password"
                  className="w-full h-11 rounded-xl border border-[#DFE1EA] bg-white px-3.5 text-[14px] text-[#18181B] placeholder:text-[#A1A1AA] outline-none focus:border-[#8B72DE] focus:ring-4 focus:ring-[#7C5CE6]/10"
                />
              )}
            </div>
          </div>
          {error && (
            <div role="alert" className="rounded-xl border border-[#F1D7D7] bg-[#FFF8F8] px-3.5 py-3 text-[12.5px] text-[#A63D3D]">
              {error}
            </div>
          )}
          {notice && (
            <div role="status" className="rounded-xl border border-[#D7EBDD] bg-[#F5FBF6] px-3.5 py-3 text-[12.5px] text-[#327143]">
              {notice}
            </div>
          )}
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-xl border border-[#E3E4EC] text-[13px] font-medium text-[#52525B] hover:bg-[#F7F7FA]"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 px-4 rounded-xl bg-[#7C5CE6] hover:bg-[#6945D1] disabled:opacity-55 text-[13px] font-semibold text-white"
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
