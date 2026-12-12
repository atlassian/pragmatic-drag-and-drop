import React, { type ReactNode, useCallback, useState } from 'react';

import invariant from 'tiny-invariant';

import Code from '@atlaskit/code/code';
import Lozenge from '@atlaskit/lozenge/new/lozenge';
import { easeIn, easeInOut, easeOut } from '@atlaskit/motion/curves';
import { type Durations, durations } from '@atlaskit/motion/utils/durations';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- to be migrated to @atlaskit/primitives/compiled – go/akcss
import { Inline } from '@atlaskit/primitives/inline';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- to be migrated to @atlaskit/primitives/compiled – go/akcss
import { Stack } from '@atlaskit/primitives/stack';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- to be migrated to @atlaskit/primitives/compiled – go/akcss
import { xcss } from '@atlaskit/primitives/xcss/xcss';
import RadioGroup from '@atlaskit/radio/radio-group';
import { type OptionsPropType } from '@atlaskit/radio/types';
import { token } from '@atlaskit/tokens';

import List from './pieces/post-drop-flash/list';

function isDurationKey(value: unknown): value is Durations {
	return typeof value === 'string' && durations.hasOwnProperty(value);
}

const easingMap = {
	easeIn,
	easeInOut,
	easeOut,
	linear: 'linear',
	browserDefault: 'ease',
};

function isEasingKey(value: unknown): value is keyof typeof easingMap {
	return typeof value === 'string' && easingMap.hasOwnProperty(value);
}

const layoutStyles = xcss({
	justifyContent: 'center',
	gap: 'space.400',
	padding: 'space.400',
});

export default function PostDropFlashPrototype(): React.JSX.Element {
	const [params, setParams] = useState<{
		duration: Durations;
		easing: keyof typeof easingMap;
	}>({
		duration: 'small',
		easing: 'easeInOut',
	});

	const triggerPostMoveFlash = useCallback(
		(element: HTMLElement) => {
			element.animate(
				[
					{
						backgroundColor: token('color.background.selected'),
					},
					{},
				],
				{
					duration: durations[params.duration],
					easing: easingMap[params.easing],
					iterations: 1,
				},
			);
		},
		[params],
	);

	const onChange = useCallback((event: React.FormEvent<HTMLFormElement>) => {
		const form = event.currentTarget;
		const formData = new FormData(form);

		const { duration, easing } = Object.fromEntries(formData.entries());

		invariant(isDurationKey(duration));
		invariant(isEasingKey(easing));

		setParams({ duration, easing });
	}, []);

	return (
		<Inline xcss={layoutStyles}>
			<List triggerPostMoveFlash={triggerPostMoveFlash} />
			<FlashParameterForm onChange={onChange} />
		</Inline>
	);
}

function OptionLabel({ children, description }: { children: ReactNode; description?: ReactNode }) {
	return (
		<Stack space="space.050">
			<Inline alignBlock="center" space="space.100">
				{children}
			</Inline>
			{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
			{description && <small style={{ margin: 0 }}>{description}</small>}
		</Stack>
	);
}

const durationOptions: OptionsPropType = [
	{
		name: 'duration',
		value: 'small',
		label: <OptionLabel description={<>Equal to 100ms</>}>Small</OptionLabel>,
	},
	{
		name: 'duration',
		value: 'medium',
		label: <OptionLabel description={<>Equal to 350ms</>}>Medium</OptionLabel>,
	},
	{
		name: 'duration',
		value: 'large',
		label: (
			<OptionLabel description={<>Equal to 700ms</>}>
				<span>Large</span>
				<Lozenge appearance="information">Current</Lozenge>
			</OptionLabel>
		),
	},
];

const easingOptions: OptionsPropType = [
	{
		name: 'easing',
		value: 'easeInOut',
		label: (
			<OptionLabel
				description={
					<>
						Equal to <Code>cubic-bezier(0.15, 1, 0.3, 1)</Code>
					</>
				}
			>
				easeInOut
			</OptionLabel>
		),
	},
	{
		name: 'easing',
		value: 'easeIn',
		label: (
			<OptionLabel
				description={
					<>
						Equal to <Code>cubic-bezier(0.8, 0, 0, 0.8)</Code>
					</>
				}
			>
				easeIn
			</OptionLabel>
		),
	},
	{
		name: 'easing',
		value: 'easeOut',
		label: (
			<OptionLabel
				description={
					<>
						Equal to <Code>cubic-bezier(0.2, 0, 0, 1)</Code>
					</>
				}
			>
				easeOut
			</OptionLabel>
		),
	},
	{
		name: 'easing',
		value: 'linear',
		label: (
			<OptionLabel
				description={
					<>
						Equal to <Code>cubic-bezier(0.0, 0.0, 1.0, 1.0)</Code>
					</>
				}
			>
				<span>Linear</span>
				<Lozenge appearance="danger">Not @atlaskit/motion</Lozenge>
			</OptionLabel>
		),
	},
	{
		name: 'easing',
		value: 'browserDefault',
		label: (
			<OptionLabel
				description={
					<>
						Equal to <Code>cubic-bezier(0.25, 0.1, 0.25, 1.0)</Code>
					</>
				}
			>
				<span>Browser default</span>
				<Lozenge appearance="information">Current</Lozenge>
				<Lozenge appearance="danger">Not @atlaskit/motion</Lozenge>
			</OptionLabel>
		),
	},
];

function FlashParameterForm({ onChange }: { onChange: React.FormEventHandler<HTMLFormElement> }) {
	return (
		<form onChange={onChange}>
			<Stack>
				<Stack>
					<strong id="duration-label">Duration</strong>
					<RadioGroup
						options={durationOptions}
						labelId="duration-label"
						// @ts-expect-error - TS2532: Indexed access may return undefined.
						defaultValue={durationOptions[0].value}
					/>
				</Stack>
				<Stack>
					<strong id="easing-label">Easing</strong>
					<RadioGroup
						options={easingOptions}
						labelId="easing-label"
						// @ts-expect-error - TS2532: Indexed access may return undefined.
						defaultValue={easingOptions[0].value}
					/>
				</Stack>
			</Stack>
		</form>
	);
}
