import { useForm } from '@inertiajs/react';

interface Color {
    id: number;
    color_name?: string;
    color_code: string;
    color_slug?: string;
    user: { id: number; name: string };
}

interface EditColorProps {
    isOpen: boolean;
    onClose: () => void;
    color: Color;
}

export default function EditColor({ isOpen, onClose, color }: EditColorProps) {
    const { data, setData, post, errors, processing } = useForm({
        color_name: color.color_name || '',
        color_code: color.color_code || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/colors/${color.id}/update`, {
            onSuccess: () => onClose(),
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-100/50" onClick={onClose}>
            <div className="w-full max-w-md rounded-lg p-6 shadow-lg dark:bg-gray-600" onClick={(e) => e.stopPropagation()}>
                <h3 className="text-xl font-semibold">Edit Color</h3>
                <form onSubmit={submit} className="mt-4 space-y-4">
                    <div className="group relative z-0 mb-5 w-full">
                        <input
                            type="text"
                            value={data.color_name}
                            onChange={(e) => setData('color_name', e.target.value)}
                            className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                            placeholder=" "
                        />
                        <label
                            htmlFor="color_name"
                            className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:font-medium peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500"
                        >
                            Color Name
                        </label>
                        {errors.color_name && <div className="text-sm text-red-500">{errors.color_name}</div>}
                    </div>
                    <div className="grid w-full gap-6 md:grid-cols-2">
                        <div className="group relative z-0 mb-5 w-full">
                            <input
                                type="color"
                                value={data.color_code}
                                onChange={(e) => setData('color_code', e.target.value)}
                                className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:focus:border-blue-500"
                                placeholder=" "
                                required
                            />
                            <label
                                htmlFor="color_code"
                                className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:font-medium peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500"
                            >
                                Color Code
                            </label>
                            {errors.color_code && <div className="text-sm text-red-500">{errors.color_code}</div>}
                        </div>
                        <div className="group relative z-0 mb-5 w-full">
                            <label
                                htmlFor="color_code"
                                className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:font-medium peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500"
                            >
                                Live Preview with Color Code
                            </label>
                            <div className="mt-2 h-5 w-40" style={{ backgroundColor: data.color_code }} />
                            <div>
                                <span className="text-2xl dark:text-white">{data.color_code}</span>
                            </div>
                            {errors.color_code && <div className="text-sm text-red-500">{errors.color_code}</div>}
                        </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                        <button type="submit" disabled={processing} className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600">
                            {processing ? 'Saving...' : 'Update'}
                        </button>
                        <button type="button" onClick={onClose} className="rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
