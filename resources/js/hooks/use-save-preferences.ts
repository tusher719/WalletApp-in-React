import { type Preferences } from '@/lib/preferences';
import { notify } from '@/utils/toast';
import { router } from '@inertiajs/react';

/** Saves the given preferences to the account at once. */
export const savePreferences = (changes: Partial<Preferences>, message = 'Saved') =>
    router.patch(route('preferences.update'), changes, {
        preserveScroll: true,
        preserveState: true,
        onSuccess: () => notify.success(message),
        onError: (errors) => notify.error(Object.values(errors)[0] ?? 'This could not be saved.'),
    });
