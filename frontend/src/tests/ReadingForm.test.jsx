import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import ReadingForm from '../components/ReadingForm';
import { getTodayDate } from '../utils/dateUtils';

function setup(reading) {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onCancel = vi.fn();
    const user = userEvent.setup();

    render(
        <ReadingForm
            reading={reading}
            onSubmit={onSubmit}
            onCancel={onCancel}
        />
    );

    return { user, onSubmit, onCancel };
}

async function fillForm(user, value) {
    await user.selectOptions(
        screen.getByLabelText('Time Slot'),
        'Morning (fasting)'
    );

    const input = screen.getByLabelText('Glucose Level (mg/dL)');

    await user.clear(input);
    await user.type(input, String(value));
}

describe('ReadingForm', () => {

    test('Displays the add reading form', () => {
        setup();

        expect(
            screen.getByRole('heading', { name: 'Add New Reading' })
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText('Reading Date')
        ).toHaveValue(getTodayDate());
    });

    test('Rejects missing required fields', async () => {
        const { user, onSubmit } = setup();

        await user.click(
            screen.getByRole('button', { name: 'Save Reading' })
        );

        expect(screen.getByRole('alert'))
            .toHaveTextContent('All fields are required');

        expect(onSubmit).not.toHaveBeenCalled();
    });

    test.each([39, 601])(
        'Rejects out-of-range glucose value: %s',
        async (value) => {
            const { user, onSubmit } = setup();

            await fillForm(user, value);

            await user.click(
                screen.getByRole('button', { name: 'Save Reading' })
            );

            expect(screen.getByRole('alert'))
                .toHaveTextContent(
                    'Glucose value must be between 40 and 600 mg/dL'
                );

            expect(onSubmit).not.toHaveBeenCalled();
        }
    );

    test('Rejects decimal glucose values', async () => {
        const { user, onSubmit } = setup();

        await fillForm(user, 120.5);

        await user.click(
            screen.getByRole('button', { name: 'Save Reading' })
        );

        expect(screen.getByRole('alert'))
            .toHaveTextContent(
                'Glucose value must be a whole number'
            );

        expect(onSubmit).not.toHaveBeenCalled();
    });

    test('Rejects future dates', async () => {
        const { user, onSubmit } = setup();

        await fillForm(user, 120);

        fireEvent.change(
            screen.getByLabelText('Reading Date'),
            { target: { value: '2099-01-01' } }
        );

        await user.click(
            screen.getByRole('button', { name: 'Save Reading' })
        );

        expect(screen.getByRole('alert'))
            .toHaveTextContent('Future dates are not allowed');

        expect(onSubmit).not.toHaveBeenCalled();
    });

    test.each([40, 120, 600])(
        'Successfully submits valid glucose value: %s',
        async (value) => {
            const { user, onSubmit } = setup();

            await fillForm(user, value);

            await user.click(
                screen.getByRole('button', { name: 'Save Reading' })
            );

            expect(onSubmit).toHaveBeenCalledTimes(1);

            expect(onSubmit).toHaveBeenCalledWith({
                date: getTodayDate(),
                slot: 'Morning (fasting)',
                value
            });
        }
    );

    test('Prepopulates fields when editing a reading', () => {
        setup({
            id: 1,
            date: '2026-12-01',
            slot: 'After lunch',
            value: 145
        });

        expect(
            screen.getByRole('heading', { name: 'Edit Reading' })
        ).toBeInTheDocument();

        expect(screen.getByLabelText('Reading Date'))
            .toHaveValue('2026-12-01');

        expect(screen.getByLabelText('Time Slot'))
            .toHaveValue('After lunch');

        expect(screen.getByLabelText('Glucose Level (mg/dL)'))
            .toHaveValue(145);

        expect(
            screen.getByRole('button', { name: 'Update Reading' })
        ).toBeInTheDocument();
    });

    test('Calls onCancel when Cancel is clicked', async () => {
        const { user, onCancel, onSubmit } = setup();

        await user.click(
            screen.getByRole('button', { name: 'Cancel' })
        );

        expect(onCancel).toHaveBeenCalledTimes(1);
        expect(onSubmit).not.toHaveBeenCalled();
    });

    test('Displays duplicate reading API error', async () => {
        const { user, onSubmit } = setup();

        onSubmit.mockRejectedValueOnce({
            response: {
                data: {
                    message: 'A reading already exists for this date and slot'
                }
            }
        });

        await fillForm(user, 120);

        await user.click(
            screen.getByRole('button', { name: 'Save Reading' })
        );

        expect(await screen.findByRole('alert'))
            .toHaveTextContent(
                'A reading already exists for this date and slot'
            );
    });

    test('Displays fallback error when submission fails', async () => {
        const { user, onSubmit } = setup();

        onSubmit.mockRejectedValueOnce(
            new Error('Network error')
        );

        await fillForm(user, 120);

        await user.click(
            screen.getByRole('button', { name: 'Save Reading' })
        );

        expect(await screen.findByRole('alert'))
            .toHaveTextContent(
                'Unable to save reading. Please try again.'
            );
    });

    test('Successfully submits an updated reading', async () => {
        const { user, onSubmit } = setup({
            id: 1,
            date: '2026-12-01',
            slot: 'After lunch',
            value: 145
        });

        const input = screen.getByLabelText(
            'Glucose Level (mg/dL)'
        );

        await user.clear(input);
        await user.type(input, '155');

        await user.click(
            screen.getByRole('button', {
                name: 'Update Reading'
            })
        );

        expect(onSubmit).toHaveBeenCalledTimes(1);

        expect(onSubmit).toHaveBeenCalledWith({
            date: '2026-12-01',
            slot: 'After lunch',
            value: 155
        });
    });

    test('Disables form buttons while saving', async () => {
        const { user, onSubmit } = setup();

        let resolveSubmission;

        const pendingSubmission = new Promise((resolve) => {
            resolveSubmission = resolve;
        });

        onSubmit.mockReturnValueOnce(pendingSubmission);

        await fillForm(user, 120);

        await user.click(
            screen.getByRole('button', {
                name: 'Save Reading'
            })
        );

        const savingButton = screen.getByRole('button', {
            name: 'Saving...'
        });

        expect(savingButton).toBeDisabled();

        expect(
            screen.getByRole('button', { name: 'Cancel' })
        ).toBeDisabled();

        await user.click(savingButton);

        expect(onSubmit).toHaveBeenCalledTimes(1);

        await act(async () => {
            resolveSubmission();
            await pendingSubmission;
        });

        expect(
            screen.getByRole('button', {
                name: 'Save Reading'
            })
        ).toBeEnabled();

        expect(
            screen.getByRole('button', { name: 'Cancel' })
        ).toBeEnabled();
    });
});