import { Profile, ProfileDetails } from './account';

/** Si hay algo que guardar. El orden en que se eligen los instrumentos no cuenta. */
export function hasProfileChanges(
  saved: Profile,
  username: string,
  { firstName, lastName, instruments }: ProfileDetails,
): boolean {
  return (
    username !== saved.username ||
    firstName !== saved.firstName ||
    lastName !== saved.lastName ||
    instruments.length !== saved.instruments.length ||
    instruments.some((code) => !saved.instruments.includes(code))
  );
}
