import { promises } from "fs";

import { CONFIG, getCalendarUrl } from "@/config";

import { backup } from "@/scripts";

import { compareCalendarsJSON, formatDiffForUser, getFile, hasICSChanges } from "@/utils";
import { normalizeSubscriptionCalendar } from "@/utils/ics/normalizeSubscriptionCalendar";

import { ClassSchedule, GroupContext } from "@/types";

import { lexicon } from "@/lexicon";

import { TelegramBot } from "@/bot";

import { getUpdatedCalendar } from "./getUpdatedCalendar";

export const updateCalendar = async (
	schedule: ClassSchedule,
	existingFile: string,
	{ group, paths, log }: GroupContext,
	bot: TelegramBot | null,
) => {
	const updatedCalendar = await getUpdatedCalendar(existingFile, schedule, log);
	if (!updatedCalendar) return;

	const updatedContent = normalizeSubscriptionCalendar(updatedCalendar.toString());
	const normalizedExistingContent = normalizeSubscriptionCalendar(existingFile);
	const hasChanges = hasICSChanges(updatedContent, normalizedExistingContent);

	if (!hasChanges && normalizedExistingContent === existingFile) {
		const existingBackup = await getFile(paths.backupActual.path);

		if (!existingBackup) {
			await backup(updatedContent, paths, log);
		}

		log.info(lexicon.log.updateSkipped);
		return;
	}

	const content = hasChanges ? updatedContent : normalizedExistingContent;
	await promises.writeFile(paths.calendar, content, "utf-8");
	log.info(lexicon.log.successfullyUpdated);

	await backup(content, paths, log);

	if (hasChanges && bot && group.chatId) {
		const diffJSON = compareCalendarsJSON(existingFile, updatedContent);
		const changes = formatDiffForUser(JSON.parse(diffJSON));

		if (!changes) {
			log.info(lexicon.log.notificationSkipped);
			return;
		}

		const calendarUrl = getCalendarUrl(group.id);

		const message = lexicon.message(changes, calendarUrl);
		const messageText =
			message.length <= CONFIG.messageMaxLength ? message : lexicon.message(lexicon.lengthExceeded, calendarUrl);

		await bot.sendMessage({ chatId: group.chatId, topicId: group.topicId }, messageText);
	}
};
