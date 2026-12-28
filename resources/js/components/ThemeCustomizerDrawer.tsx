import AppearanceOptions from '@/components/AppearanceOptions';
import { useAppearance } from '@/hooks/use-appearance';
import { Drawer } from '@mantine/core';

export default function ThemeCustomizerDrawer({ opened, onClose }: { opened: boolean; onClose: () => void }) {
    const { isDefault, resetDefaults } = useAppearance();

    return (
        <Drawer
            opened={opened}
            onClose={onClose}
            position="right"
            size={400}
            padding={0}
            // Only the close button and Done close it. The page behind is dimmed and blocked, but not blurred, so changes stay visible.
            closeOnClickOutside={false}
            closeOnEscape={false}
            overlayProps={{ backgroundOpacity: 0.5, blur: 0 }}
            closeButtonProps={{ 'aria-label': 'Close appearance settings' }}
            classNames={{ content: 'look-drawer', header: 'look-drawer-header', body: 'look-drawer-body' }}
            title={
                <>
                    Appearance
                    <small>Saved in this browser as you change it</small>
                </>
            }
        >
            <div className="look-drawer-scroll">
                <AppearanceOptions />
            </div>
            <footer className="look-drawer-footer">
                <button type="button" className="look-reset" onClick={resetDefaults} disabled={isDefault}>
                    Reset to default
                </button>
                <button type="button" className="look-done" onClick={onClose}>
                    Done
                </button>
            </footer>
        </Drawer>
    );
}
