import { useEffect, useState, type CSSProperties, type ElementType, type ReactNode } from 'react';
import {
    Accessibility, Activity, AirVent, AlarmClock, AlertCircle, Ambulance, Anchor, AppWindow, Apple, Armchair, ArrowDownLeft, ArrowLeftRight,
    ArrowUpRight, Atom, Award, Axe, Baby, Backpack, BadgeCent, BadgeCheck, BadgeDollarSign, BadgePercent, Banana, Bandage, Banknote, BarChart,
    BarChart3, Barcode, Bath, Battery, BatteryCharging, Bean, Bed, BedDouble, BedSingle, Beef, Beer, Bell, BicepsFlexed, Bike, Binoculars, Bird,
    Bitcoin, Blocks, Bluetooth, Bone, Book, BookMarked, BookOpen, BookOpenText, Bookmark, Bot, Box, Boxes, Brain, Briefcase, BriefcaseBusiness,
    BriefcaseMedical, Brush, Bug, Building, Building2, Bus, BusFront, Cable, CableCar, Cake, CakeSlice, Calculator, Calendar, CalendarClock,
    CalendarDays, Camera, CandlestickChart, Candy, CandyCane, Car, CarFront, CarTaxiFront, Caravan, Carrot, Castle, Cat, Cctv, ChartCandlestick,
    ChartColumn, ChartLine, ChartNoAxesColumnIncreasing, ChartNoAxesCombined, ChartPie, CheckCircle, ChefHat, Cherry, Church, Cigarette, CigaretteOff,
    CircleAlert, CircleCheckBig, CircleDollarSign, CircleParking, Citrus, Clapperboard, ClipboardCheck, ClipboardList, Clock, Cloud, CloudDownload,
    CloudRain, CloudSun, Clover, Code, Code2, CodeXml, Coffee, Cog, Coins, Compass, Cookie, CookingPot, Cpu, CreditCard, Croissant, Cross, Crown,
    CupSoda, Database, Dessert, Diamond, Dices, Dna, Dog, DollarSign, Donut, DoorClosed, DoorOpen, Download, DownloadCloud, Drama, Drill, Droplet,
    Droplets, Drum, Drumstick, Dumbbell, Ear, Earth, Edit2, Edit3, Egg, EggFried, Eraser, Euro, Eye, Factory, Fan, Feather, Fence, FerrisWheel,
    FileText, Files, Film, Fish, Flag, Flame, FlaskConical, Flower, Flower2, Folder, FolderKanban, FolderOpen, Footprints, ForkKnife,
    ForkKnifeCrossed, Forklift, Frown, Fuel, Gamepad, Gamepad2, Gauge, Gavel, Gem, Gift, GlassWater, Glasses, Globe, Globe2, Goal, GraduationCap,
    Grape, Guitar, Ham, Hammer, HandCoins, HandHeart, HandHelping, Handshake, HardDrive, HardHat, Headphones, Headset, Heart, HeartHandshake,
    HeartPulse, Heater, HelpingHand, Highlighter, Home, Hospital, Hotel, House, HousePlug, HousePlus, IceCream, IceCream2, IceCreamBowl, IceCreamCone,
    Image, Images, IndianRupee, JapaneseYen, Joystick, Key, KeyRound, Keyboard, Lamp, LampCeiling, LampDesk, LampFloor, Landmark, Languages, Laptop,
    Laugh, Layers, Layers3, Leaf, LeafyGreen, Library, LifeBuoy, Lightbulb, LineChart, Link, ListTodo, Lock, Lollipop, Luggage, Mail, Map, MapPin,
    MapPinned, Martini, Medal, Megaphone, Meh, MemoryStick, MessageCircle, Mic, Microscope, Microwave, Milestone, Milk, MilkOff, Monitor, MonitorPlay,
    MonitorSmartphone, Moon, MoonStar, Mountain, MountainSnow, Mouse, Music, Navigation, Newspaper, Notebook, NotebookPen, NotebookText, Nut, Package,
    PackageCheck, PackageOpen, PaintBucket, PaintRoller, Paintbrush, Palette, Palmtree, Paperclip, ParkingCircle, ParkingMeter, PartyPopper, PawPrint,
    Pen, PenLine, PenTool, Pencil, PencilRuler, Percent, PersonStanding, Phone, PhoneCall, PhoneIncoming, Piano, PieChart, PiggyBank, Pill,
    PillBottle, Pizza, Plane, PlaneLanding, PlaneTakeoff, Plug, PlugZap, PlugZap2, Popcorn, Popsicle, PoundSterling, Power, Presentation, Printer,
    Puzzle, QrCode, Rabbit, Radio, Rainbow, Receipt, ReceiptText, Recycle, RefreshCw, Refrigerator, Repeat, Rocket, RollerCoaster, Route, Router,
    Ruler, Sailboat, Salad, Sandwich, Satellite, SatelliteDish, Scale, ScanBarcode, School, School2, Scissors, Send, SendToBack, Server, Settings,
    Shield, ShieldCheck, Ship, Shirt, ShoppingBag, ShoppingBasket, ShoppingCart, Shovel, ShowerHead, Signature, Signpost, Siren, Smartphone, Smile,
    SmilePlus, Snail, Snowflake, Sofa, Soup, Sparkles, Speaker, SprayCan, Sprout, Squirrel, Stamp, Star, Stars, Stethoscope, Store, Sun, Sunrise,
    Sunset, Swords, Syringe, Tablet, Tablets, Tag, Tags, Target, Tent, TentTree, Terminal, TestTube, Thermometer, Ticket, TicketPercent, Tickets,
    Toilet, Tornado, ToyBrick, Tractor, TrafficCone, Train, TrainFront, TrainTrack, TramFront, Trash2, TreeDeciduous, TreePalm, TreePine, Trees,
    TrendingDown, TrendingUp, Trophy, Truck, Turtle, Tv, Umbrella, University, Usb, User, User2, UserPlus, UserRound, Users, Users2, UsersRound,
    Utensils, UtensilsCrossed, Vault, Vegan, Verified, Video, Volleyball, Wallet, Wallet2, WalletCards, WalletMinimal, Warehouse, WashingMachine,
    Watch, Waves, Webcam, Wheat, Wifi, Wind, Wine, Wrench, Zap,
} from 'lucide-react';

/**
 * The icons that people can choose, by the name that is saved with an item. Add a new icon of the IconPicker here too.
 * Never use "import * as Icons from 'lucide-react'": that puts all 1500 icons on the page.
 */
export const ICONS: Record<string, ElementType | undefined> = {
    Accessibility, Activity, AirVent, AlarmClock, AlertCircle, Ambulance, Anchor, AppWindow, Apple, Armchair, ArrowDownLeft, ArrowLeftRight,
    ArrowUpRight, Atom, Award, Axe, Baby, Backpack, BadgeCent, BadgeCheck, BadgeDollarSign, BadgePercent, Banana, Bandage, Banknote, BarChart,
    BarChart3, Barcode, Bath, Battery, BatteryCharging, Bean, Bed, BedDouble, BedSingle, Beef, Beer, Bell, BicepsFlexed, Bike, Binoculars, Bird,
    Bitcoin, Blocks, Bluetooth, Bone, Book, BookMarked, BookOpen, BookOpenText, Bookmark, Bot, Box, Boxes, Brain, Briefcase, BriefcaseBusiness,
    BriefcaseMedical, Brush, Bug, Building, Building2, Bus, BusFront, Cable, CableCar, Cake, CakeSlice, Calculator, Calendar, CalendarClock,
    CalendarDays, Camera, CandlestickChart, Candy, CandyCane, Car, CarFront, CarTaxiFront, Caravan, Carrot, Castle, Cat, Cctv, ChartCandlestick,
    ChartColumn, ChartLine, ChartNoAxesColumnIncreasing, ChartNoAxesCombined, ChartPie, CheckCircle, ChefHat, Cherry, Church, Cigarette, CigaretteOff,
    CircleAlert, CircleCheckBig, CircleDollarSign, CircleParking, Citrus, Clapperboard, ClipboardCheck, ClipboardList, Clock, Cloud, CloudDownload,
    CloudRain, CloudSun, Clover, Code, Code2, CodeXml, Coffee, Cog, Coins, Compass, Cookie, CookingPot, Cpu, CreditCard, Croissant, Cross, Crown,
    CupSoda, Database, Dessert, Diamond, Dices, Dna, Dog, DollarSign, Donut, DoorClosed, DoorOpen, Download, DownloadCloud, Drama, Drill, Droplet,
    Droplets, Drum, Drumstick, Dumbbell, Ear, Earth, Edit2, Edit3, Egg, EggFried, Eraser, Euro, Eye, Factory, Fan, Feather, Fence, FerrisWheel,
    FileText, Files, Film, Fish, Flag, Flame, FlaskConical, Flower, Flower2, Folder, FolderKanban, FolderOpen, Footprints, ForkKnife,
    ForkKnifeCrossed, Forklift, Frown, Fuel, Gamepad, Gamepad2, Gauge, Gavel, Gem, Gift, GlassWater, Glasses, Globe, Globe2, Goal, GraduationCap,
    Grape, Guitar, Ham, Hammer, HandCoins, HandHeart, HandHelping, Handshake, HardDrive, HardHat, Headphones, Headset, Heart, HeartHandshake,
    HeartPulse, Heater, HelpingHand, Highlighter, Home, Hospital, Hotel, House, HousePlug, HousePlus, IceCream, IceCream2, IceCreamBowl, IceCreamCone,
    Image, Images, IndianRupee, JapaneseYen, Joystick, Key, KeyRound, Keyboard, Lamp, LampCeiling, LampDesk, LampFloor, Landmark, Languages, Laptop,
    Laugh, Layers, Layers3, Leaf, LeafyGreen, Library, LifeBuoy, Lightbulb, LineChart, Link, ListTodo, Lock, Lollipop, Luggage, Mail, Map, MapPin,
    MapPinned, Martini, Medal, Megaphone, Meh, MemoryStick, MessageCircle, Mic, Microscope, Microwave, Milestone, Milk, MilkOff, Monitor, MonitorPlay,
    MonitorSmartphone, Moon, MoonStar, Mountain, MountainSnow, Mouse, Music, Navigation, Newspaper, Notebook, NotebookPen, NotebookText, Nut, Package,
    PackageCheck, PackageOpen, PaintBucket, PaintRoller, Paintbrush, Palette, Palmtree, Paperclip, ParkingCircle, ParkingMeter, PartyPopper, PawPrint,
    Pen, PenLine, PenTool, Pencil, PencilRuler, Percent, PersonStanding, Phone, PhoneCall, PhoneIncoming, Piano, PieChart, PiggyBank, Pill,
    PillBottle, Pizza, Plane, PlaneLanding, PlaneTakeoff, Plug, PlugZap, PlugZap2, Popcorn, Popsicle, PoundSterling, Power, Presentation, Printer,
    Puzzle, QrCode, Rabbit, Radio, Rainbow, Receipt, ReceiptText, Recycle, RefreshCw, Refrigerator, Repeat, Rocket, RollerCoaster, Route, Router,
    Ruler, Sailboat, Salad, Sandwich, Satellite, SatelliteDish, Scale, ScanBarcode, School, School2, Scissors, Send, SendToBack, Server, Settings,
    Shield, ShieldCheck, Ship, Shirt, ShoppingBag, ShoppingBasket, ShoppingCart, Shovel, ShowerHead, Signature, Signpost, Siren, Smartphone, Smile,
    SmilePlus, Snail, Snowflake, Sofa, Soup, Sparkles, Speaker, SprayCan, Sprout, Squirrel, Stamp, Star, Stars, Stethoscope, Store, Sun, Sunrise,
    Sunset, Swords, Syringe, Tablet, Tablets, Tag, Tags, Target, Tent, TentTree, Terminal, TestTube, Thermometer, Ticket, TicketPercent, Tickets,
    Toilet, Tornado, ToyBrick, Tractor, TrafficCone, Train, TrainFront, TrainTrack, TramFront, Trash2, TreeDeciduous, TreePalm, TreePine, Trees,
    TrendingDown, TrendingUp, Trophy, Truck, Turtle, Tv, Umbrella, University, Usb, User, User2, UserPlus, UserRound, Users, Users2, UsersRound,
    Utensils, UtensilsCrossed, Vault, Vegan, Verified, Video, Volleyball, Wallet, Wallet2, WalletCards, WalletMinimal, Warehouse, WashingMachine,
    Watch, Waves, Webcam, Wheat, Wifi, Wind, Wine, Wrench, Zap,
};

type Library = Record<string, ElementType | undefined>;
let library: Library | undefined;
let loading: Promise<Library> | undefined;

/** Every icon there is. Only for a saved name that the list above does not have, such as one from the picker of before. */
const loadLibrary = () => loading ??= import('all-lucide-icons').then((file) => {
    const all = file as unknown as Library & { default?: Library };
    return library = all.default ?? all;
}).catch((error) => {
    // So a later icon tries again.
    loading = undefined;
    throw error;
});

interface ItemIconProps {
    name?: string | null;
    /** Shown when there is no icon with this name. */
    missing: ReactNode;
    className?: string;
    style?: CSSProperties;
    'aria-hidden'?: boolean | 'true' | 'false';
}

/** The icon with the name that is saved with an item. */
export function ItemIcon({ name, missing, ...props }: ItemIconProps) {
    const known = name ? ICONS[name] : undefined;
    const unknown = !!name && !known && /^[A-Z]/.test(name);
    const [all, setAll] = useState(library);

    useEffect(() => {
        if (!unknown || all) return;
        let here = true;
        loadLibrary().then((icons) => here && setAll(icons), () => here && setAll({}));
        return () => { here = false; };
    }, [unknown, all]);

    const Icon = known ?? (unknown ? all?.[name] : undefined);
    if (Icon) return <Icon {...props} />;
    // Keeps the place while the library loads.
    return unknown && !all ? <svg width={24} height={24} {...props} /> : missing;
}
