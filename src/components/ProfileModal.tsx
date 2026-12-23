import {useEffect, useRef, useState} from 'react';
import type {ChangeEvent, FormEvent} from 'react';
import {Trash2, Upload, X} from 'lucide-react';
import type {UserProfile} from '../types/finance';
import {UserAvatar} from './UserProfileMenu';

interface ProfileModalProps {
  isOpen: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSave: (profile: UserProfile) => boolean;
}

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

export function ProfileModal({isOpen, profile, onClose, onSave}: ProfileModalProps) {
  const [name, setName] = useState(profile.name);
  const [subtitle, setSubtitle] = useState(profile.subtitle);
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | undefined>(profile.avatarDataUrl);
  const [error, setError] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setName(profile.name);
    setSubtitle(profile.subtitle);
    setAvatarDataUrl(profile.avatarDataUrl);
    setError('');
    const timer = window.setTimeout(() => nameRef.current?.focus(), 30);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, profile, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    if (!file.type.startsWith('image/')) {
      setError('Please choose a valid image file.');
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setError('Image must be smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarDataUrl(reader.result);
        setError('');
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Enter your display name.');
      nameRef.current?.focus();
      return;
    }
    const ok = onSave({
      name: name.trim(),
      subtitle: subtitle.trim(),
      avatarDataUrl,
    });
    if (ok) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div
        className="pw-animate-fade fixed inset-0 backdrop-blur-[3px]"
        style={{backgroundColor: 'var(--pw-modal-backdrop)'}}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="pw-animate-modal relative z-10 w-full max-w-[420px] border"
        style={{
          backgroundColor: 'var(--pw-surface)',
          borderColor: 'var(--pw-border)',
          borderRadius: 'var(--pw-radius-modal)',
          boxShadow: '0 24px 64px -20px rgba(15, 13, 26, 0.35)',
        }}
      >
        <div
          className="flex items-center justify-between px-6 py-5 border-b"
          style={{borderColor: 'var(--pw-border)'}}
        >
          <h2
            id="profile-modal-title"
            className="text-[18px] font-bold tracking-[-0.015em]"
            style={{color: 'var(--pw-text)'}}
          >
            Edit Profile
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
            style={{color: 'var(--pw-text-secondary)'}}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 flex flex-col gap-5">
          {/* Avatar preview & upload */}
          <div className="flex items-center gap-4">
            <UserAvatar profile={{name: name || 'PW', subtitle, avatarDataUrl}} size={60} />
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
                aria-label="Upload avatar photo"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="pw-btn-secondary h-9 px-3 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Upload size={14} aria-hidden="true" />
                <span>Upload Photo</span>
              </button>
              {avatarDataUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarDataUrl(undefined)}
                  className="h-9 px-3 rounded-[10px] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--pw-danger-bg)',
                    color: 'var(--pw-danger)',
                  }}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>

          {error && (
            <p role="alert" className="text-[13px] font-medium" style={{color: 'var(--pw-danger)'}}>
              {error}
            </p>
          )}

          <div>
            <label
              htmlFor="profile-name"
              className="block text-[13px] font-medium mb-1.5"
              style={{color: 'var(--pw-text-secondary)'}}
            >
              Display Name <span style={{color: 'var(--pw-danger)'}}>*</span>
            </label>
            <input
              ref={nameRef}
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Your name"
              maxLength={48}
              className="pw-input w-full h-11 px-3.5 text-[14.5px]"
            />
          </div>

          <div>
            <label
              htmlFor="profile-subtitle"
              className="block text-[13px] font-medium mb-1.5"
              style={{color: 'var(--pw-text-secondary)'}}
            >
              Workspace Label <span style={{color: 'var(--pw-text-muted)'}}>(optional)</span>
            </label>
            <input
              id="profile-subtitle"
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="e.g. Personal Workspace"
              maxLength={48}
              className="pw-input w-full h-11 px-3.5 text-[14.5px]"
            />
          </div>

          <div
            className="pt-4 border-t flex items-center justify-end gap-2.5"
            style={{borderColor: 'var(--pw-border)'}}
          >
            <button
              type="button"
              onClick={onClose}
              className="pw-btn-secondary h-10 px-4 text-[14px] font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="pw-btn-primary h-10 px-5 text-[14px] font-semibold cursor-pointer"
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
