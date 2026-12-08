<script lang="ts">
    import { onMount } from 'svelte';
    import {
        formatDate,
        getNextWeekdayDate,
        calculateHours,
        calculateTotalHours,
        createId,
        type TimeEntry,
        getFirstWeekdayOfMonth
    } from '#lib/utils.js';
    import { getEntries, saveEntries } from '#lib/db.js';

    let date = $state(getFirstWeekdayOfMonth(new Date()));
    let startTime = $state('09:00');
    let endTime = $state('11:45');
    let entries = $state<TimeEntry[]>([]);
    let saveError = $state<string | null>(null);

    const showTable = $derived(entries.length > 0);
    const totalHours = $derived(calculateTotalHours(entries));

    onMount(() => {
        getEntries()
            .then((saved) => {
                entries = saved.sort(byDate);

                const lastEntry = entries.at(-1);
                if (lastEntry) {
                    date = getNextWeekdayDate(lastEntry.date);
                }
            })
            .catch((error) => {
                console.error('Failed to load entries from IndexedDB', error);
            });
    });

    function byDate(a: TimeEntry, b: TimeEntry): number {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
    }

    function persist(): void {
        // Snapshot the reactive state into plain objects before structured-cloning into IndexedDB
        saveEntries($state.snapshot(entries))
            .then(() => {
                saveError = null;
            })
            .catch((error) => {
                console.error('Failed to save entries to IndexedDB', error);
                saveError = 'Could not save your entries. Changes may be lost when the page is reloaded.';
            });
    }

    function addEntry(): void {
        if (!date || !startTime || !endTime) {
            alert('Please fill in all fields');
            return;
        }

        if (startTime >= endTime) {
            alert('End time must be after start time');
            return;
        }

        entries = [...entries, {
            id: createId(),
            date,
            startTime,
            endTime,
            hours: calculateHours(date, startTime, endTime)
        }].sort(byDate);

        persist();

        date = getNextWeekdayDate(date);
        startTime = '09:00';
        endTime = '11:45';
    }

    function deleteEntry(id: string): void {
        entries = entries.filter((entry: TimeEntry) => entry.id !== id);
        persist();
    }

</script>

<svelte:head>
    <title>Work Time Tracker</title>
</svelte:head>

<div class="container">
    <h1>Work Time Tracker</h1>

    {#if saveError}
        <div class="error-banner" role="alert">
            <p>{saveError}</p>
            <button class="dismiss-btn" aria-label="Dismiss error" onclick={() => (saveError = null)}>×</button>
        </div>
    {/if}

    <div class="input-section">
        <div class="form-group">
            <div>
                <label for="date">Date</label>
                <input type="date" id="date" bind:value={date}>
            </div>
            <div>
                <label for="startTime">Start Time</label>
                <input type="time" id="startTime" bind:value={startTime}>
            </div>
            <div>
                <label for="endTime">End Time</label>
                <input type="time" id="endTime" bind:value={endTime}>
            </div>
        </div>
        <button onclick={addEntry}>Add Work Period</button>
    </div>

    <div class="summary-section">
        <div class="summary-label">Total Hours Worked</div>
        <div class="summary-value">{totalHours}</div>
    </div>

    <table id="timeTable" class:visible={showTable}>
        <thead>
            <tr>
                <th>Date</th>
                <th>Times</th>
                <th>Hours Worked</th>
                <th>Action</th>
            </tr>
        </thead>
        <tbody>
            {#each entries as entry (entry.id)}
                <tr>
                    <td>{formatDate(entry.date)}</td>
                    <td>{entry.startTime} ➡️ {entry.endTime}</td>
                    <td class="time-display">{entry.hours}</td>
                    <td><button class="delete-btn" onclick={() => deleteEntry(entry.id)}>Delete</button></td>
                </tr>
            {/each}
        </tbody>
    </table>
</div>
