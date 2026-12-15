import { DEFAULT_USER, type UserProfile } from '../../src/types/reciquito';

export function inferUserFromLoginEmail(prev: UserProfile, email: string): UserProfile {
  const inferredName = email.split('@')[0]?.split('.')[0];
  const formattedName = inferredName
    ? inferredName.charAt(0).toUpperCase() + inferredName.slice(1)
    : DEFAULT_USER.name;
  const cleanFirst = formattedName.toLowerCase() === 'ivan' ? 'Iván' : formattedName;

  return {
    ...prev,
    email,
    name: cleanFirst,
    fullName: cleanFirst === 'Iván' ? 'Iván Sevilla' : `${cleanFirst} Quito`,
  };
}

export function applySignUpProfile(
  prev: UserProfile,
  payload: { name: string; fullName: string; email: string },
): UserProfile {
  return {
    ...prev,
    name: payload.name,
    fullName: payload.fullName,
    email: payload.email,
  };
}

export function applyUpdatedProfile(
  prev: UserProfile,
  payload: { fullName: string; email: string },
): UserProfile {
  const firstName = payload.fullName.split(/\s+/)[0] || prev.name;
  return {
    ...prev,
    name: firstName,
    fullName: payload.fullName,
    email: payload.email,
  };
}
