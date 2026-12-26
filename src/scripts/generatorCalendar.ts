import ical, { ICalCalendar } from "ical-generator";

import { prepareEventData, setAlarms } from "@/utils";

import { CalendarGenerationOptions, ScheduleEntry } from "@/types";

export const generateCalendar = async ({ schedule }: CalendarGenerationOptions): Promise<ICalCalendar> => {
	const calendar: ICalCalendar = ical({
		name: "UMTE",
		description: "Class Schedule",
		timezone: "Europe/Moscow",
	});

	schedule.forEach(async (scheduleItem: ScheduleEntry) => {
		const event = prepareEventData({ scheduleItem });

		const icalEvent = calendar.createEvent(event);

		setAlarms(icalEvent);
	});

	return calendar;
};
