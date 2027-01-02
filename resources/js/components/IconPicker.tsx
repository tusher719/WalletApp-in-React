import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as LucideIcons from 'lucide-react';
import { ChevronDown, LayoutGrid, Search, X } from 'lucide-react';
import { Modal, Badge } from '@mantine/core';
import { textOn } from '@/hooks/use-appearance';
import '../../css/icon-picker.css';

export interface IconPickerProps {
    selectedIcon?: string;
    onSelectIcon?: (icon: string) => void;
    value?: string;
    onChange?: (icon: string) => void;
    label?: string;
    error?: string;
    compact?: boolean;
    /** The colour of the item, for the preview of the chosen icon. */
    color?: string;
}

const CATEGORIES: Record<string, string[]> = {
    Popular: [
        'Wallet', 'DollarSign', 'CreditCard', 'PiggyBank', 'Banknote', 'Coins', 'Receipt', 'TrendingUp', 'TrendingDown', 'ShoppingCart',
        'ShoppingBag', 'ShoppingBasket', 'Home', 'Car', 'CarTaxiFront', 'Bus', 'Train', 'Plane', 'Fuel', 'Coffee', 'CupSoda', 'GlassWater',
        'Utensils', 'UtensilsCrossed', 'Pizza', 'Sandwich', 'Soup', 'Salad', 'Cookie', 'Candy', 'Cherry', 'Citrus', 'Nut', 'Smartphone',
        'Phone', 'Wifi', 'Zap', 'Droplet', 'Tv', 'Film', 'Gamepad2', 'Ticket', 'Shirt', 'Gift', 'Flower2', 'BookOpen', 'GraduationCap',
        'PenTool', 'Printer', 'Newspaper', 'Pill', 'Cross', 'Thermometer', 'Syringe', 'Cigarette', 'ToyBrick', 'Wrench', 'Heart', 'Smile',
        'Star', 'Briefcase', 'Users', 'Award', 'Layers', 'Tag',
        'MonitorSmartphone', 'Monitor', 'EggFried', 'Globe', 'HandCoins', 'Landmark', 'Pencil',
    ],
    Finance: [
        'Wallet', 'WalletCards', 'WalletMinimal', 'DollarSign', 'CircleDollarSign', 'Euro', 'PoundSterling', 'IndianRupee', 'JapaneseYen',
        'Bitcoin', 'CreditCard', 'PiggyBank', 'Banknote', 'Coins', 'HandCoins', 'Receipt', 'ReceiptText', 'Calculator', 'TrendingUp',
        'TrendingDown', 'PieChart', 'BarChart', 'ChartColumn', 'ChartLine', 'ChartCandlestick', 'Activity', 'Target', 'Goal', 'Landmark',
        'Scale', 'Building', 'Building2', 'Vault', 'Gem', 'Diamond', 'Crown', 'ArrowLeftRight', 'ArrowUpRight', 'ArrowDownLeft', 'Repeat',
        'RefreshCw', 'Percent', 'BadgeCent', 'Handshake', 'FileText', 'Signature', 'Lock', 'KeyRound', 'ShieldCheck',
    ],
    Shopping: [
        'ShoppingCart', 'ShoppingBag', 'ShoppingBasket', 'Package', 'PackageOpen', 'PackageCheck', 'Box', 'Boxes', 'Gift', 'Tag', 'Tags',
        'Percent', 'BadgePercent', 'BadgeDollarSign', 'Ticket', 'TicketPercent', 'Store', 'Barcode', 'QrCode', 'ScanBarcode', 'Shirt',
        'Footprints', 'Glasses', 'Watch', 'Gem', 'Scissors', 'SprayCan', 'Umbrella', 'Backpack', 'Sofa', 'Lamp', 'Armchair',
    ],
    Food: [
        'Utensils', 'UtensilsCrossed', 'Pizza', 'Sandwich', 'Soup', 'Salad', 'CookingPot', 'ChefHat', 'Microwave', 'Refrigerator', 'Apple',
        'Banana', 'Cherry', 'Citrus', 'Grape', 'Carrot', 'LeafyGreen', 'Vegan', 'Bean', 'Nut', 'Wheat', 'Croissant', 'Cookie', 'Cake',
        'CakeSlice', 'Candy', 'CandyCane', 'Lollipop', 'Popcorn', 'Donut', 'Dessert', 'IceCream', 'IceCreamBowl', 'Popsicle', 'Egg',
        'EggFried', 'Beef', 'Ham', 'Drumstick', 'Fish',
    ],
    Drinks: [
        'Coffee', 'CupSoda', 'GlassWater', 'Milk', 'MilkOff', 'Wine', 'Beer', 'Martini', 'Droplet', 'Droplets', 'Cigarette', 'CigaretteOff',
    ],
    Transport: [
        'Car', 'CarFront', 'CarTaxiFront', 'Bus', 'BusFront', 'Train', 'TrainFront', 'TrainTrack', 'Bike', 'Plane', 'PlaneTakeoff',
        'PlaneLanding', 'Ship', 'Sailboat', 'Truck', 'Tractor', 'Ambulance', 'Caravan', 'Forklift', 'Rocket', 'CableCar', 'Fuel',
        'ParkingMeter', 'CircleParking', 'TrafficCone', 'MapPin', 'Map', 'Navigation', 'Compass', 'Route', 'Milestone', 'Signpost',
        'Anchor', 'Footprints', 'Gauge', 'LifeBuoy',
    ],
    Travel: [
        'Plane', 'Luggage', 'Briefcase', 'Tent', 'TentTree', 'Caravan', 'Hotel', 'BedDouble', 'BedSingle', 'Palmtree', 'Mountain',
        'MountainSnow', 'Waves', 'Globe', 'Earth', 'Map', 'MapPinned', 'Compass', 'Binoculars', 'Backpack', 'Camera', 'Ticket', 'Tickets',
        'FerrisWheel', 'RollerCoaster', 'Castle', 'Church', 'MoonStar', 'Sunrise', 'Sunset',
    ],
    Bills: [
        'Zap', 'Lightbulb', 'Plug', 'PlugZap', 'Droplet', 'Droplets', 'ShowerHead', 'Flame', 'Heater', 'Wifi', 'Router', 'Phone',
        'PhoneCall', 'PhoneIncoming', 'Smartphone', 'Tv', 'Satellite', 'SatelliteDish', 'Radio', 'Mail', 'Receipt', 'FileText',
        'CalendarClock', 'CalendarDays', 'Bell', 'Trash2', 'Recycle', 'Shield', 'Umbrella',
    ],
    Home: [
        'Home', 'HousePlug', 'HousePlus', 'Building', 'Building2', 'Warehouse', 'DoorOpen', 'DoorClosed', 'Key', 'KeyRound', 'Sofa',
        'Armchair', 'Lamp', 'LampDesk', 'LampCeiling', 'LampFloor', 'Bed', 'BedDouble', 'Bath', 'ShowerHead', 'Toilet', 'WashingMachine',
        'Refrigerator', 'Microwave', 'AirVent', 'Fan', 'Heater', 'Fence', 'Shovel', 'Hammer', 'Wrench', 'Drill', 'PaintRoller',
        'PaintBucket', 'Paintbrush', 'Brush', 'Ruler', 'Axe', 'Cctv', 'AlarmClock',
    ],
    Health: [
        'Pill', 'PillBottle', 'Tablets', 'Syringe', 'Stethoscope', 'Thermometer', 'Cross', 'Hospital', 'Ambulance', 'HeartPulse', 'Heart',
        'Activity', 'Bandage', 'BriefcaseMedical', 'Microscope', 'TestTube', 'FlaskConical', 'Dna', 'Brain', 'Bone', 'Eye', 'Ear',
        'Accessibility', 'Dumbbell', 'BicepsFlexed', 'Bike', 'Apple', 'Scissors', 'Bath', 'Siren',
    ],
    Education: [
        'GraduationCap', 'School', 'University', 'Book', 'BookOpen', 'BookOpenText', 'BookMarked', 'Library', 'Notebook', 'NotebookPen',
        'NotebookText', 'Pen', 'Pencil', 'PenTool', 'PenLine', 'PencilRuler', 'Ruler', 'Eraser', 'Highlighter', 'Paperclip', 'Newspaper',
        'FileText', 'Files', 'Folder', 'FolderOpen', 'FolderKanban', 'Printer', 'Calculator', 'Microscope', 'Atom', 'FlaskConical',
        'Languages', 'Presentation', 'MonitorPlay', 'Lightbulb', 'Backpack',
    ],
    Tech: [
        'Laptop', 'Monitor', 'MonitorPlay', 'Smartphone', 'Tablet', 'Watch', 'Headphones', 'Headset', 'Keyboard', 'Mouse', 'Cpu',
        'MemoryStick', 'HardDrive', 'Usb', 'Server', 'Database', 'Cloud', 'CloudDownload', 'Wifi', 'Bluetooth', 'Battery',
        'BatteryCharging', 'Power', 'Zap', 'Cable', 'Plug', 'Router', 'Printer', 'Webcam', 'Camera', 'Speaker', 'Mic', 'Code', 'CodeXml',
        'Terminal', 'Bug', 'Bot', 'AppWindow', 'Globe', 'Download', 'Link',
        'MonitorSmartphone',
    ],
    Fun: [
        'Film', 'Clapperboard', 'Popcorn', 'Tv', 'Ticket', 'Gamepad', 'Gamepad2', 'Joystick', 'Dices', 'Puzzle', 'ToyBrick', 'Blocks',
        'Music', 'Headphones', 'Guitar', 'Piano', 'Drum', 'Mic', 'Radio', 'Camera', 'Video', 'Image', 'Images', 'Palette', 'Brush',
        'PartyPopper', 'Drama', 'Trophy', 'Medal', 'Award', 'Swords', 'Volleyball', 'Target', 'FerrisWheel', 'Rocket', 'Bot', 'SendToBack',
        'Layers',
    ],
    People: [
        'User', 'Users', 'UsersRound', 'UserRound', 'UserPlus', 'Baby', 'Smile', 'SmilePlus', 'Laugh', 'Meh', 'Frown', 'Heart',
        'HeartHandshake', 'Handshake', 'HandHeart', 'HandHelping', 'HandCoins', 'MessageCircle', 'Phone', 'Mail', 'Gift', 'Cake',
        'PartyPopper', 'PersonStanding', 'Crown',
    ],
    Nature: [
        'Sun', 'Moon', 'MoonStar', 'Star', 'Cloud', 'CloudRain', 'CloudSun', 'Snowflake', 'Wind', 'Tornado', 'Rainbow', 'Umbrella', 'Flame',
        'Leaf', 'Sprout', 'TreePine', 'TreeDeciduous', 'Palmtree', 'Trees', 'Clover', 'Flower', 'Flower2', 'Mountain', 'Waves', 'Dog',
        'Cat', 'Bird', 'Fish', 'Rabbit', 'Squirrel', 'Turtle', 'Snail', 'Bug', 'Egg', 'PawPrint', 'Feather',
    ],
    Work: [
        'Briefcase', 'BriefcaseBusiness', 'Building2', 'Factory', 'Store', 'Warehouse', 'HardHat', 'Hammer', 'Wrench', 'Cog', 'Settings',
        'Clock', 'Calendar', 'CalendarDays', 'ClipboardList', 'ClipboardCheck', 'CheckCircle', 'ListTodo', 'FolderKanban', 'Presentation',
        'ChartNoAxesCombined', 'Megaphone', 'Mail', 'Send', 'Phone', 'Printer', 'FileText', 'Stamp', 'Gavel', 'Scale', 'Shield',
        'BadgeCheck', 'Flag', 'Bookmark', 'AlertCircle', 'Sparkles', 'Cigarette',
    ],
};

const ALL_ICONS: string[] = Array.from(
    new Set(Object.values(CATEGORIES).flat())
);

const TAB_ICONS: Record<string, string> = {
    Popular: 'Star', Finance: 'Wallet', Shopping: 'ShoppingBag', Food: 'Utensils', Drinks: 'CupSoda', Transport: 'Car', Travel: 'Plane', Bills: 'Receipt',
    Home: 'Home', Health: 'HeartPulse', Education: 'GraduationCap', Tech: 'Laptop', Fun: 'Gamepad2', People: 'Users', Nature: 'Leaf', Work: 'Briefcase',
};

/** What people type for an icon that has another name. */
const WORDS: Record<string, string> = {
    Cigarette: 'smoking smoke', Nut: 'badam peanut', CupSoda: 'cold drink juice cola', GlassWater: 'pani', Droplet: 'water pani', Coffee: 'tea cha', Cherry: 'achar pickle',
    Citrus: 'fruit froot fol lemon', Apple: 'fruit fol', Banana: 'fruit kola', Cookie: 'biscuit biscut snacks', Candy: 'chocolate sweet misti', Sandwich: 'burger fast food snacks',
    EggFried: 'breakfast nasta dim', UtensilsCrossed: 'lunch dinner restaurant food', Utensils: 'lunch dinner restaurant food', Soup: 'dinner', Fish: 'mach', Drumstick: 'chicken murgi', Beef: 'meat mangsho goru',
    Wheat: 'rice chal', ShoppingCart: 'bazar market groceries', ShoppingBasket: 'bazar market groceries', ShoppingBag: 'bazar market', Store: 'shop dokan market',
    CarTaxiFront: 'auto cng rickshaw uber pathao', Train: 'metro rail', Bike: 'cycle', Fuel: 'petrol octane gas', Zap: 'electricity current bidyut', Flame: 'gas', Wifi: 'internet net', Globe: 'internet web',
    Phone: 'call recharge mobile', Smartphone: 'mobile recharge bkash nagad', Home: 'house rent basha bari', KeyRound: 'rent', Landmark: 'bank', HandCoins: 'income loan dhar', Banknote: 'salary cash taka money', DollarSign: 'money', Coins: 'money taka',
    PiggyBank: 'savings', Pill: 'medicine drug oshudh', Stethoscope: 'doctor daktar', Cross: 'medical hospital', Shirt: 'clothes clothing jama', Gamepad2: 'gaming', Film: 'movie cinema', ToyBrick: 'toys khelna', GraduationCap: 'tuition university', BookOpen: 'study boi',
    Cat: 'pet', Dog: 'pet', Baby: 'child kid', HandHeart: 'donation zakat charity', Dumbbell: 'gym fitness', Scissors: 'haircut salon', MonitorSmartphone: 'computer pc', Monitor: 'computer pc', Laptop: 'computer pc', Gem: 'jewellery gold', Moon: 'islam ramadan eid',
};

const component = (name: string) => (LucideIcons as unknown as Record<string, React.ElementType | undefined>)[name];

/** "ShoppingCart" as "Shopping cart". */
const readable = (name: string) => {
    const words = name.replace(/([a-z])([A-Z0-9])/g, '$1 $2');
    return words[0] + words.slice(1).toLowerCase();
};

/** The words that start with what is typed come first. */
function find(query: string) {
    const rank = (name: string) => {
        const text = readable(name).toLowerCase();
        const words = WORDS[name] ?? '';
        if (text.startsWith(query) || name.toLowerCase().startsWith(query)) return 0;
        if (` ${text} ${words}`.includes(` ${query}`)) return 1;
        return `${text} ${name.toLowerCase()} ${words}`.includes(query) ? 2 : 3;
    };
    return ALL_ICONS.map((name) => ({ name, at: rank(name) })).filter(({ at }) => at < 3).sort((a, b) => a.at - b.at).map(({ name }) => name);
}

/** Every icon once, under the first category that has it. */
const EVERY_SECTION = (() => {
    const seen = new Set<string>();
    return Object.entries(CATEGORIES).filter(([title]) => title !== 'Popular').concat([['Popular', CATEGORIES.Popular]]).map(([title, names]) => ({
        title: title === 'Popular' ? 'More' : title,
        names: names.filter((name) => !seen.has(name) && seen.add(name)),
    })).filter(({ names }) => names.length);
})();

export default function IconPicker({
    compact = false,
    selectedIcon,
    onSelectIcon,
    value,
    onChange,
    label = 'Icon',
    error,
    color,
}: IconPickerProps) {
    const currentIcon = value || selectedIcon || 'Wallet';
    const setIcon = onChange || onSelectIcon || (() => {});

    const [opened, setOpened] = useState(false);
    const [search, setSearch] = useState('');
    const [tab, setTab] = useState('Popular');
    /** The icon under the mouse or with the focus. Its name is at the bottom. */
    const [pointed, setPointed] = useState<string | null>(null);
    const list = useRef<HTMLDivElement>(null);
    const field = useRef<HTMLInputElement>(null);

    const query = search.trim().toLowerCase();
    const sections = useMemo(() => {
        if (query) return [{ title: '', names: find(query) }];
        return tab === 'All' ? EVERY_SECTION : [{ title: '', names: CATEGORIES[tab] }];
    }, [query, tab]);
    const shown = sections.flatMap(({ names }) => names);

    const CurrentIconComponent = (component(currentIcon) || LucideIcons.Wallet) as React.ElementType;
    // Some icons have two names, such as Home and House.
    const isCurrent = (name: string) => component(name) === CurrentIconComponent;
    // Tab stops once in the list, and the arrow keys go through it.
    const stop = shown.find(isCurrent) ?? shown[0];

    useEffect(() => { list.current?.scrollTo({ top: 0 }); }, [query, tab]);
    // Brings the category and the chosen icon into view. The window is there one frame after it opens.
    useEffect(() => {
        if (!opened) return;
        const frame = requestAnimationFrame(() => list.current?.parentElement?.querySelectorAll('[aria-pressed="true"]').forEach((item) => item.scrollIntoView({ block: 'nearest', inline: 'nearest' })));
        return () => cancelAnimationFrame(frame);
    }, [opened]);

    const open = () => {
        setSearch('');
        setPointed(null);
        // Starts where the chosen icon is.
        setTab(Object.keys(CATEGORIES).find((name) => CATEGORIES[name].some(isCurrent)) ?? 'Popular');
        setOpened(true);
    };

    const handleSelect = (iconName: string) => {
        setIcon(iconName);
        setOpened(false);
    };

    const move = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
        const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button'));
        const at = items.indexOf(document.activeElement as HTMLButtonElement);
        if (at < 0) return;
        event.preventDefault();
        const here = items[at].getBoundingClientRect();
        // The next row may be in another section, so go by the place on the screen.
        const row = (down: boolean) => {
            const beyond = items.filter((item) => { const { top } = item.getBoundingClientRect(); return down ? top > here.top + 4 : top < here.top - 4; });
            const edge = (down ? beyond[0] : beyond[beyond.length - 1])?.getBoundingClientRect().top;
            return beyond.filter((item) => Math.abs(item.getBoundingClientRect().top - edge!) < 4)
                .sort((one, two) => Math.abs(one.getBoundingClientRect().left - here.left) - Math.abs(two.getBoundingClientRect().left - here.left))[0];
        };
        const next = { ArrowLeft: items[at - 1], ArrowRight: items[at + 1], ArrowUp: row(false), ArrowDown: row(true), Home: items[0], End: items[items.length - 1] }[event.key];
        if (next) next.focus();
        else if (event.key === 'ArrowUp') field.current?.focus();
    };

    const preview = pointed ?? currentIcon;
    const PreviewIcon = (component(preview) || LucideIcons.Wallet) as React.ElementType;

    return (
        <div>
            {label && (
                <label className="mb-1 block text-xs font-medium text-neutral-900 dark:text-white">
                    {label}
                </label>
            )}

            <button
                type="button"
                onClick={open}
                aria-label={compact ? `Change icon, selected ${readable(currentIcon)}` : undefined}
                className={`flex w-full cursor-pointer items-center justify-between rounded-lg border border-neutral-300 bg-white transition-all hover:border-primary hover:shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 ${compact ? 'h-10 px-3' : 'p-2.5'}`}
            >
                {compact ? (
                    <>
                        <span className="flex min-w-0 items-center gap-2">
                            <CurrentIconComponent className="h-5 w-5 shrink-0 text-primary" />
                            <span className="truncate text-sm font-medium">{readable(currentIcon)}</span>
                        </span>
                        <ChevronDown className="h-4 w-4 shrink-0 text-neutral-500" />
                    </>
                ) : <>
                <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <CurrentIconComponent className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">Selected Icon</p>
                        <p className="text-sm font-semibold text-neutral-900 dark:text-white">{currentIcon}</p>
                    </div>
                </div>
                <Badge variant="light" color="gray" size="sm">
                    Change
                </Badge>
                </>}
            </button>

            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}

            <Modal opened={opened} onClose={() => setOpened(false)} withCloseButton={false} centered size={720} padding={0} radius={16} classNames={{ content: 'icon-picker', body: 'icon-picker-body' }} aria-label="Choose an icon">
                <header className="icon-picker-head">
                    <h2>Choose an icon</h2>
                    <button type="button" aria-label="Close" title="Close" onClick={() => setOpened(false)}><X aria-hidden="true" /></button>
                    <div className="icon-picker-search">
                        <Search aria-hidden="true" />
                        <input ref={field} data-autofocus data-mantine-stop-propagation={search ? true : undefined} value={search} onChange={(event) => { setSearch(event.target.value); setPointed(null); }} placeholder={`Search ${ALL_ICONS.length} icons, e.g. bazar, tea, rent`} aria-label="Search icons" autoComplete="off" enterKeyHint="done"
                            onKeyDown={(event) => {
                                if (event.key === 'Enter') {
                                    event.preventDefault();
                                    if (query && shown[0]) handleSelect(shown[0]);
                                } else if (event.key === 'ArrowDown') {
                                    event.preventDefault();
                                    list.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
                                } else if (event.key === 'Escape' && search) {
                                    // The attribute above keeps the window open.
                                    setSearch('');
                                }
                            }} />
                        {search && <button type="button" aria-label="Clear the search" title="Clear" onClick={() => { setSearch(''); field.current?.focus(); }}><X aria-hidden="true" /></button>}
                    </div>
                </header>
                <div className="icon-picker-main">
                    <nav className="icon-picker-tabs" aria-label="Icon categories">
                        {[...Object.keys(CATEGORIES), 'All'].map((name) => {
                            const TabIcon = component(TAB_ICONS[name]) ?? LayoutGrid;
                            return <button key={name} type="button" aria-pressed={!query && tab === name}
                                onClick={() => { setSearch(''); setPointed(null); setTab(name); }}>
                                <TabIcon aria-hidden="true" /><span>{name}</span><small>{(CATEGORIES[name] ?? ALL_ICONS).length}</small>
                            </button>;
                        })}
                    </nav>
                    <div ref={list} className="icon-picker-list" onKeyDown={move} onMouseLeave={() => setPointed(null)}>
                        {query && shown.length > 0 && <p className="icon-picker-count" role="status">{shown.length} {shown.length === 1 ? 'icon' : 'icons'} for “{search.trim()}”</p>}
                        {sections.map(({ title, names }) => <section key={title}>
                            {title && <h3>{title}</h3>}
                            <div className="icon-picker-grid">
                                {names.map((name) => {
                                    const Icon = (component(name) || LucideIcons.HelpCircle) as React.ElementType;
                                    return <button key={name} type="button" title={readable(name)} aria-label={readable(name)} aria-pressed={isCurrent(name)} tabIndex={name === stop ? 0 : -1}
                                        onMouseEnter={() => setPointed(name)} onFocus={() => setPointed(name)} onClick={() => handleSelect(name)}><Icon aria-hidden="true" /></button>;
                                })}
                            </div>
                        </section>)}
                        {!shown.length && <div className="icon-picker-empty">
                            <Search aria-hidden="true" />
                            <p>No icon for “{search.trim()}”</p>
                            <button type="button" onClick={() => { setSearch(''); setTab('All'); field.current?.focus(); }}>Show all icons</button>
                        </div>}
                    </div>
                </div>
                <footer className="icon-picker-foot">
                    <i style={color ? { background: color, color: textOn(color) } : undefined}><PreviewIcon aria-hidden="true" /></i>
                    <div><strong>{readable(preview)}</strong><small>{isCurrent(preview) ? 'Chosen now' : 'Click to choose'}</small></div>
                </footer>
            </Modal>
        </div>
    );
}
