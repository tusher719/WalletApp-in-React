// resources/js/Pages/Wallets/Tag/ShowTag.tsx
interface Tag {
    id: number;
    name: string;
    slug: string;
    icon?: string;
    color?: string;
    status: string;
    user: { name: string };
}

interface ShowTagProps {
    isOpen: boolean;
    onClose: () => void;
    tag: Tag;
}

export default function ShowTag({ isOpen, onClose, tag }: ShowTagProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" onClick={onClose}>
            <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
                <h3 className="text-xl font-semibold">Tag Details</h3>
                <div className="mt-4 space-y-2">
                    <p><strong>Name:</strong> {tag.name}</p>
                    <p><strong>Slug:</strong> {tag.slug}</p>
                    <p><strong>Icon:</strong> {tag.icon || 'N/A'}</p>
                    <p><strong>Color:</strong> {tag.color || 'N/A'}</p>
                    {tag.color && (
                        <div
                            style={{
                                backgroundColor: tag.color,
                                width: '20px',
                                height: '20px',
                                display: 'inline-block',
                                marginLeft: '8px',
                                borderRadius: '4px',
                            }}
                        ></div>
                    )}
                    <p><strong>Status:</strong> {tag.status}</p>
                    <p><strong>User:</strong> {tag.user.name}</p>
                </div>
                <button
                    onClick={onClose}
                    className="mt-4 rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600"
                >
                    Close
                </button>
            </div>
        </div>
    );
}