// resources/js/pages/wallets/Category/IconPicker.tsx
// VERSION: 7.0 - Wrapped tabs + 600+ icons + fixed search
// LAST UPDATED: 2025-01-13

import * as Icons from 'lucide-react';
import { Search, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';

interface IconPickerProps {
    selectedIcon: string;
    onSelectIcon: (icon: string) => void;
}

// Massive Icon Library - 600+ icons organized by category
const ICON_CATEGORIES = {
    'All': [], // Will be populated with all icons
    'Popular': [
        'Home', 'User', 'Settings', 'Heart', 'Star', 'Bell', 'Mail', 'Phone',
        'Calendar', 'Clock', 'Search', 'Filter', 'Download', 'Upload', 'Share2', 'Save',
        'Edit', 'Trash2', 'Plus', 'Check', 'X', 'Copy', 'Clipboard', 'Eye',
    ],
    'Business': [
        'Briefcase', 'Building', 'Building2', 'Store', 'Factory', 'Warehouse', 'School', 'Church',
        'DollarSign', 'Euro', 'Pound', 'IndianRupee', 'Yen', 'Bitcoin', 'CreditCard', 'Wallet',
        'Banknote', 'Coins', 'Receipt', 'Calculator', 'TrendingUp', 'TrendingDown', 'PieChart',
        'BarChart', 'BarChart2', 'BarChart3', 'BarChart4', 'LineChart', 'Activity', 'Target', 'Award', 'Trophy', 'Medal',
        'Presentation', 'FileText', 'FilePlus', 'FileCheck', 'FileX', 'FolderOpen',
        'Archive', 'Package', 'Boxes', 'Scale', 'Gavel', 'Landmark', 'ScrollText', 'Stamp',
    ],
    'Shopping': [
        'ShoppingCart', 'ShoppingBag', 'Package', 'Package2', 'PackageOpen', 'PackageCheck', 'PackageX', 'PackagePlus',
        'Box', 'Boxes', 'Gift', 'Tag', 'Tags', 'Percent', 'BadgePercent', 'BadgeDollarSign',
        'Ticket', 'QrCode', 'Barcode', 'Scan', 'ScanLine', 'Store', 'Storefront',
        'Receipt', 'CreditCard', 'Wallet', 'Coins', 'Banknote', 'DollarSign', 'ShoppingBasket',
    ],
    'Food': [
        'Coffee', 'Pizza', 'Apple', 'Soup', 'Utensils', 'UtensilsCrossed', 'Cookie',
        'Cake', 'CakeSlice', 'IceCream', 'IceCream2', 'Wine', 'Beer', 'Sandwich', 'Salad',
        'Drumstick', 'Popcorn', 'Ham', 'Beef', 'Fish', 'CookingPot', 'ChefHat', 'Martini', 'GlassWater',
        'Milk', 'Egg', 'EggFried', 'Citrus', 'Cherry', 'Candy', 'CandyCane', 'Lollipop', 'GlassWater'
    ],
    'Transport': [
        'Car', 'CarFront', 'CarTaxiFront', 'Bike', 'BusFront', 'Bus', 'Train', 'TrainFront', 'TrainTrack',
        'Plane', 'PlaneTakeoff', 'PlaneLanding', 'Ship', 'Sailboat', 'Anchor', 'Truck', 'TramFront',
        'Fuel', 'ParkingCircle', 'ParkingSquare', 'MapPin', 'Map', 'Navigation', 'Navigation2', 'Compass',
        'Route', 'TrafficCone', 'Construction', 'Cog', 'Wrench', 'Hammer', 'Milestone', 'Signpost',
    ],
    'Tech': [
        'Laptop', 'Monitor', 'MonitorSmartphone', 'Smartphone', 'Tablet', 'Watch', 'Keyboard', 'KeyboardMusic',
        'Mouse', 'MousePointer', 'MousePointer2', 'Cpu', 'HardDrive', 'Server', 'Database', 'Cloud',
        'CloudUpload', 'CloudDownload', 'Wifi', 'WifiOff', 'Bluetooth', 'BluetoothOff', 'BluetoothConnected',
        'Signal', 'SignalHigh', 'SignalMedium', 'SignalLow', 'SignalZero', 'Battery', 'BatteryCharging', 'BatteryFull', 'BatteryLow',
        'Power', 'PowerOff', 'Zap', 'ZapOff', 'Plug', 'Plug2', 'Cable', 'Usb', 'Radio', 'Rss',
    ],
    'Chat': [
        'MessageSquare', 'MessageCircle', 'MessagesSquare', 'Send', 'SendHorizonal', 'SendToBack', 'Inbox',
        'Mail', 'MailOpen', 'MailCheck', 'MailX', 'MailPlus', 'MailMinus', 'AtSign', 'Hash', 'Phone', 'PhoneCall',
        'PhoneIncoming', 'PhoneOutgoing', 'PhoneMissed', 'PhoneForwarded', 'PhoneOff', 'Video', 'VideoOff',
        'Voicemail', 'MessageSquarePlus', 'MessageSquareMore', 'Reply', 'ReplyAll', 'Forward', 'MessageSquareDashed',
    ],
    'Media': [
        'Music', 'Music2', 'Music3', 'Music4', 'Mic', 'MicOff', 'Radio', 'Headphones', 'Headset',
        'Speaker', 'Volume', 'Volume1', 'Volume2', 'VolumeX', 'Camera', 'CameraOff', 'Video',
        'VideoOff', 'Film', 'Clapperboard', 'Image', 'ImagePlus', 'ImageMinus', 'Images', 'PlayCircle',
        'PauseCircle', 'Play', 'Pause', 'StopCircle', 'SkipForward', 'SkipBack', 'FastForward',
        'Rewind', 'Repeat', 'Repeat1', 'Shuffle', 'Gamepad', 'Gamepad2', 'Tv', 'Tv2', 'Monitor',
        'Cast', 'Airplay', 'Disc', 'Disc2', 'Disc3', 'Album', 'ListMusic', 'Library',
    ],
    'Files': [
        'File', 'FileText', 'FileCode', 'FileCode2', 'FileJson', 'FileJson2', 'FileSpreadsheet', 'FileImage', 'FileVideo', 'FileVideo2',
        'FileAudio', 'FileAudio2', 'Files', 'FilePlus', 'FilePlus2', 'FileMinus', 'FileMinus2', 'FileCheck', 'FileCheck2', 'FileX', 'FileX2', 'Folder',
        'FolderOpen', 'FolderPlus', 'FolderMinus', 'FolderCheck', 'FolderX', 'FolderArchive', 'Archive', 'ArchiveRestore',
        'ArchiveX', 'Book', 'BookOpen', 'BookMarked', 'Bookmark', 'BookmarkPlus', 'Library', 'BookCopy',
        'Newspaper', 'ScrollText', 'NotebookPen', 'NotebookTabs', 'StickyNote', 'FileStack',
    ],
    'Edit': [
        'Edit', 'Edit2', 'Edit3', 'Pencil', 'PencilLine', 'Pen', 'PenTool', 'Eraser',
        'Trash', 'Trash2', 'Save', 'SaveAll', 'Copy', 'CopyPlus', 'CopyCheck', 'CopyX', 'Clipboard',
        'ClipboardCopy', 'ClipboardCheck', 'ClipboardList', 'ClipboardPaste', 'ClipboardX', 'Cut', 'Scissors',
        'Check', 'CheckCircle', 'CheckCircle2', 'CheckSquare', 'X', 'XCircle', 'XSquare', 'XOctagon',
        'Plus', 'PlusCircle', 'PlusSquare', 'Minus', 'MinusCircle', 'MinusSquare', 'Equal',
    ],
    'Users': [
        'User', 'UserCircle', 'UserSquare', 'UserRound', 'Users', 'Users2', 'UsersRound',
        'UserPlus', 'UserMinus', 'UserCheck', 'UserX', 'Contact', 'ContactRound', 'Baby',
        'PersonStanding', 'UserCog', 'UserCog2', 'Badge', 'BadgeCheck', 'BadgeX', 'BadgeAlert', 'BadgeHelp',
        'IdCard', 'Fingerprint', 'ScanFace', 'Smile', 'Frown', 'Meh', 'Laugh', 'SmilePlus',
    ],
    'Nature': [
        'Sun', 'SunMedium', 'SunDim', 'Sunrise', 'Sunset', 'Moon', 'MoonStar', 'Cloud',
        'CloudRain', 'CloudSnow', 'CloudLightning', 'CloudDrizzle', 'CloudFog', 'CloudHail', 'Cloudy',
        'Wind', 'Tornado', 'Droplet', 'Droplets', 'Waves', 'Snowflake', 'Flame', 'Zap',
        'TreePine', 'TreeDeciduous', 'Trees', 'Flower', 'Flower2', 'Leaf', 'Sprout', 'Clover',
        'Mountain', 'MountainSnow', 'Palmtree', 'Bug', 'Bird', 'Rabbit', 'Squirrel', 'Cat', 'Dog',
    ],
    'Health': [
        'Heart', 'HeartPulse', 'HeartHandshake', 'HeartCrack', 'HeartOff', 'Activity', 'Pill', 'Syringe',
        'Stethoscope', 'Thermometer', 'ThermometerSun', 'ThermometerSnowflake', 'Ambulance',
        'Hospital', 'Cross', 'Plus', 'Minus', 'Dumbbell', 'Bike', 'Footprints', 'TrendingUp',
        'Apple', 'Salad', 'Milk', 'Ban', 'CircleSlash', 'BedDouble', 'BedSingle', 'Bandage',
    ],
    'Security': [
        'Lock', 'LockOpen', 'LockKeyhole', 'Key', 'KeyRound', 'KeySquare', 'Shield', 'ShieldCheck',
        'ShieldAlert', 'ShieldX', 'ShieldPlus', 'ShieldQuestion', 'Eye', 'EyeOff', 'Fingerprint', 'Scan',
        'ScanFace', 'ScanLine', 'ScanEye', 'UserCheck', 'UserX', 'AlertTriangle', 'AlertCircle',
        'AlertOctagon', 'Info', 'HelpCircle', 'ShieldOff', 'CircleSlash',
    ],
    'Social': [
        'Share', 'Share2', 'Users', 'UsersRound', 'Globe', 'Globe2', 'Link', 'Link2', 'ExternalLink',
        'Unlink', 'Unlink2', 'Rss', 'AtSign', 'Hash', 'MessageCircle', 'MessagesSquare', 'ThumbsUp',
        'ThumbsDown', 'Heart', 'Star', 'Bookmark', 'Flag', 'FlagTriangleRight', 'Send', 'UserPlus',
        'UserCheck', 'Bell', 'BellRing', 'BellOff', 'HandHeart', 'Handshake', 'PartyPopper',
    ],
    'Arrows': [
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowUpRight', 'ArrowUpLeft',
        'ArrowDownRight', 'ArrowDownLeft', 'ArrowBigUp', 'ArrowBigDown', 'ArrowBigLeft',
        'ArrowBigRight', 'ChevronUp', 'ChevronDown', 'ChevronLeft', 'ChevronRight',
        'ChevronsUp', 'ChevronsDown', 'ChevronsLeft', 'ChevronsRight', 'ChevronsUpDown', 'ChevronsLeftRight',
        'MoveUp', 'MoveDown', 'MoveLeft', 'MoveRight', 'Move', 'Maximize', 'Maximize2', 'Minimize', 'Minimize2',
        'Expand', 'Shrink', 'CornerUpLeft', 'CornerUpRight', 'CornerDownLeft', 'CornerDownRight', 'Import', 'Export',
    ],
    'UI': [
        'Menu', 'MoreVertical', 'MoreHorizontal', 'Grip', 'GripVertical', 'GripHorizontal',
        'Plus', 'Minus', 'X', 'Check', 'Maximize', 'Minimize', 'Maximize2', 'Minimize2',
        'ZoomIn', 'ZoomOut', 'SlidersHorizontal', 'SlidersVertical', 'Settings', 'Settings2',
        'ToggleLeft', 'ToggleRight', 'Layout', 'LayoutGrid', 'LayoutList', 'LayoutDashboard', 'Columns',
        'Rows', 'Split', 'AlignLeft', 'AlignCenter', 'AlignRight', 'AlignJustify',
        'Contrast', 'Palette', 'Pipette', 'Paintbrush', 'PaintBucket', 'Panels',
    ],
    'Symbols': [
        'Circle', 'CircleDot', 'CircleDashed', 'Square', 'SquareDot', 'SquareDashed', 'Triangle', 'Diamond', 'Hexagon',
        'Octagon', 'Pentagon', 'Star', 'StarHalf', 'Sparkle', 'Sparkles', 'Gem', 'Award', 'Medal',
        'Trophy', 'Flag', 'FlagTriangleRight', 'Bookmark', 'BookmarkPlus', 'Heart',
        'Infinity', 'Zap', 'Target', 'Crosshair', 'CircleEqual', 'CircleOff',
        'Hash', 'Asterisk', 'AtSign', 'Ampersand', 'PercentCircle', 'Equal', 'NotEqual',
    ],
    'Time': [
        'Clock', 'Clock1', 'Clock2', 'Clock3', 'Clock4', 'Clock5', 'Clock6', 'Clock7',
        'Clock8', 'Clock9', 'Clock10', 'Clock11', 'Clock12', 'AlarmClock', 'AlarmClockCheck', 'AlarmClockOff',
        'Timer', 'TimerOff', 'TimerReset', 'Hourglass', 'Calendar', 'CalendarDays', 'CalendarRange',
        'CalendarCheck', 'CalendarCheck2', 'CalendarX', 'CalendarX2', 'CalendarPlus', 'CalendarClock', 'CalendarHeart', 'CalendarSearch',
    ],
    'Weather': [
        'Sun', 'SunMedium', 'SunDim', 'Sunrise', 'Sunset', 'Moon', 'MoonStar', 'Cloud',
        'CloudRain', 'CloudRainWind', 'CloudSnow', 'CloudLightning', 'CloudDrizzle', 'CloudFog', 'CloudHail',
        'Cloudy', 'Wind', 'Tornado', 'Snowflake', 'Thermometer', 'ThermometerSun',
        'ThermometerSnowflake', 'Droplet', 'Droplets', 'Umbrella', 'UmbrellaOff', 'Rainbow',
    ],
    'Games': [
        'Gamepad', 'Gamepad2', 'Dices', 'Dice1', 'Dice2', 'Dice3', 'Dice4', 'Dice5',
        'Dice6', 'Puzzle', 'Spade', 'Club', 'Diamond', 'Heart', 'Trophy', 'Award',
        'Medal', 'Star', 'Target', 'Crosshair', 'Swords', 'Sword', 'Shield', 'Crown',
    ],
    'Dev': [
        'Code', 'Code2', 'CodeSquare', 'Terminal', 'TerminalSquare', 'Braces', 'Bug', 'BugPlay', 'BugOff',
        'GitBranch', 'GitCommit', 'GitCommitHorizontal', 'GitMerge', 'GitPullRequest', 'Github',
        'Gitlab', 'Database', 'Server', 'ServerCog', 'HardDrive', 'FileCode', 'FileJson', 'Regex',
        'Binary', 'Box', 'Package', 'PackageCheck', 'Cpu', 'MemoryStick', 'Webhook',
    ],
    'Office': [
        'Printer', 'Projector', 'Monitor', 'Laptop', 'FileText', 'FolderOpen', 'Archive',
        'Paperclip', 'Pin', 'PinOff', 'Highlighter', 'Stamp', 'Ruler', 'Calculator',
        'Calendar', 'Clock', 'Bell', 'Briefcase', 'Building', 'Scale', 'Presentation',
    ],
    'Home': [
        'Home', 'House', 'Building', 'Building2', 'DoorOpen', 'DoorClosed', 'Warehouse',
        'Sofa', 'Armchair', 'Bed', 'BedDouble', 'BedSingle', 'Bath', 'Refrigerator',
        'WashingMachine', 'Microwave', 'Lamp', 'LampCeiling', 'LampDesk', 'LampFloor',
    ],
};

// Populate 'All' category with all icons
ICON_CATEGORIES['All'] = Object.values(ICON_CATEGORIES)
    .flat()
    .filter((icon, index, self) => self.indexOf(icon) === index && icon !== ''); // Remove duplicates and empty strings

export default function IconPicker({ selectedIcon, onSelectIcon }: IconPickerProps) {
    const [showPicker, setShowPicker] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState<string>('All');

    // Get all icons from all categories
    const allIcons = useMemo(() => {
        return ICON_CATEGORIES['All'];
    }, []);

    // Filter icons based on search OR active category
    const filteredIcons = useMemo(() => {
        if (searchTerm) {
            // When searching, search across ALL icons
            return allIcons.filter((icon) =>
                icon.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        // When not searching, show only active category
        return ICON_CATEGORIES[activeCategory as keyof typeof ICON_CATEGORIES] || [];
    }, [searchTerm, activeCategory, allIcons]);

    const handleIconSelect = (iconName: string) => {
        onSelectIcon(iconName);
        setShowPicker(false);
        setSearchTerm('');
        setActiveCategory('All');
    };

    const SelectedIconComponent = Icons[selectedIcon as keyof typeof Icons] as React.ComponentType<{ className?: string }>;

    return (
        <div>
            <label className="mb-1 block text-xs font-medium text-neutral-900 dark:text-white">
                Icon <span className="text-red-500">*</span>
            </label>

            {/* Trigger Button */}
            <button
                type="button"
                onClick={() => setShowPicker(true)}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg border border-neutral-300 bg-white p-2 transition-all hover:border-purple-500 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none dark:border-neutral-600 dark:bg-neutral-800"
            >
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-neutral-100 dark:bg-neutral-700">
                    {SelectedIconComponent && <SelectedIconComponent className="h-5 w-5 text-neutral-700 dark:text-neutral-300" />}
                </div>
                <div className="flex-1 text-left">
                    <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Selected Icon</p>
                    <p className="text-xs font-semibold text-neutral-900 dark:text-white">{selectedIcon}</p>
                </div>
                <Icons.ChevronDown className="h-4 w-4 text-neutral-400" />
            </button>

            {/* Centered Modal */}
            {showPicker && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fadeIn"
                        onClick={() => setShowPicker(false)}
                    />

                    <div className="animate-slideUp relative z-10 flex h-[85vh] w-full max-w-5xl flex-col rounded-xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-700 dark:bg-neutral-800">
                        {/* Header */}
                        <div className="flex-shrink-0 border-b border-neutral-200 p-4 dark:border-neutral-700">
                            <div className="mb-3 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="rounded-lg bg-purple-100 p-2 dark:bg-purple-900">
                                        <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-300" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-neutral-900 dark:text-white">Choose Icon</h3>
                                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                            {searchTerm ? `${filteredIcons.length} results` : `${allIcons.length} icons available`}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowPicker(false)}
                                    className="cursor-pointer rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600 dark:hover:bg-neutral-700"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            {/* Search */}
                            <div className="relative mb-3">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search icons..."
                                    autoFocus
                                    className="w-full rounded-lg border border-neutral-300 bg-white py-2 pl-10 pr-4 text-sm transition-all focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                                />
                            </div>

                            {/* Category Tags - Multi-line Wrap */}
                            {!searchTerm && (
                                <div className="flex flex-wrap gap-1.5">
                                    {Object.entries(ICON_CATEGORIES).map(([category, icons]) => (
                                        <button
                                            key={category}
                                            type="button"
                                            onClick={() => setActiveCategory(category)}
                                            className={`flex-shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                                                activeCategory === category
                                                    ? 'bg-purple-600 text-white shadow-md'
                                                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-600'
                                            }`}
                                        >
                                            {category}
                                            <span className={`ml-1.5 ${activeCategory === category ? 'text-white/80' : 'text-neutral-500'}`}>
                                                {icons.length}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Icons Grid - Full Width */}
                        <div className="flex-1 overflow-y-auto p-4">
                            {filteredIcons.length > 0 ? (
                                <>
                                    {!searchTerm && (
                                        <h4 className="mb-3 text-sm font-semibold text-neutral-900 dark:text-white">
                                            {activeCategory} <span className="text-xs font-normal text-neutral-500">({filteredIcons.length})</span>
                                        </h4>
                                    )}
                                    <div className="grid grid-cols-8 gap-2 sm:grid-cols-10 md:grid-cols-12 lg:grid-cols-14">
                                        {filteredIcons.map((iconName) => {
                                            const IconComponent = Icons[iconName as keyof typeof Icons] as React.ComponentType<{ className?: string }>;
                                            const isSelected = selectedIcon === iconName;

                                            return (
                                                <button
                                                    key={iconName}
                                                    type="button"
                                                    onClick={() => handleIconSelect(iconName)}
                                                    className={`group relative flex flex-col items-center gap-1 rounded-lg p-2 transition-all hover:scale-105 ${
                                                        isSelected
                                                            ? 'bg-purple-600 text-white shadow-lg ring-2 ring-purple-400 ring-offset-2'
                                                            : 'bg-neutral-100 text-neutral-700 hover:bg-purple-50 dark:bg-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-600'
                                                    }`}
                                                    title={iconName}
                                                >
                                                    {IconComponent && <IconComponent className="h-5 w-5" />}
                                                    <span className="text-[9px] font-medium leading-tight text-center break-all line-clamp-1">
                                                        {iconName}
                                                    </span>

                                                    {isSelected && (
                                                        <div className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-green-500 shadow-lg">
                                                            <Icons.Check className="h-2.5 w-2.5 text-white" />
                                                        </div>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </>
                            ) : (
                                <div className="flex h-full items-center justify-center py-12">
                                    <div className="text-center">
                                        <Icons.SearchX className="mx-auto h-12 w-12 text-neutral-400" />
                                        <p className="mt-2 text-sm font-medium text-neutral-600 dark:text-neutral-400">No icons found</p>
                                        <p className="text-xs text-neutral-500">Try a different search term</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="flex-shrink-0 border-t border-neutral-200 p-4 dark:border-neutral-700">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900">
                                        {SelectedIconComponent && <SelectedIconComponent className="h-5 w-5 text-purple-600 dark:text-purple-300" />}
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Selected</p>
                                        <p className="text-sm font-semibold text-neutral-900 dark:text-white">{selectedIcon}</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowPicker(false)}
                                    className="cursor-pointer rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2 text-sm font-medium text-white shadow-lg transition-all hover:from-purple-700 hover:to-pink-700"
                                >
                                    Done
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
