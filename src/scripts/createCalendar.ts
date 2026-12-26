import { promises } from "fs";

import { getCalendarUrl } from "@/config";

import { backup, generateCalendar } from "@/scripts";

import { ClassSchedule, GroupContext } from "@/types";

import { lexicon } from "@/lexicon";

import { TelegramBot } from "@/bot";

export const createCalendar = async (
	schedule: ClassSchedule,
	{ group, paths, log }: GroupContext,
	bot: TelegramBot | null,
) => {
	const calendar = await generateCalendar({ schedule });
	if (!calendar) {
		log.error(lexicon.log.errorGeneratingCalendar);
		return;
	}

	await promises.writeFile(paths.calendar, calendar.toString(), "utf-8");

	log.info(lexicon.log.newCalendarEvents(schedule.length));
	log.info(lexicon.log.newCalendarCreated);

	await backup(calendar, paths, log);

	if (bot && group.chatId) {
		const message = lexicon.calendarCreatedMessage(getCalendarUrl(group.id));
		await bot.sendMessage({ chatId: group.chatId, topicId: group.topicId }, message);
	}
};
