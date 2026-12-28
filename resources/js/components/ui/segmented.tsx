import { SegmentedControl } from '@mantine/core';
import type { ReactNode } from 'react';

const classNames = { root: 'ui-segmented', indicator: 'ui-segmented-thumb', control: 'ui-segmented-item', label: 'ui-segmented-label' };

/** A switch between a few choices, of which one is always on. */
export default function Segmented<T extends string>({ label, value, onChange, options, wide }: {
    label: string; value: T; onChange: (value: T) => void; options: { value: T; label: ReactNode }[]; wide?: boolean;
}) {
    return <SegmentedControl classNames={classNames} aria-label={label} value={value} onChange={(next) => onChange(next as T)} fullWidth={wide} transitionDuration={220} data={options} />;
}
