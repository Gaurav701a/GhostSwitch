package com.ghostswitch.common.util;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Date/time utility helpers.
 */
public final class DateUtils {

    private static final DateTimeFormatter DISPLAY_FORMAT =
            DateTimeFormatter.ofPattern("MMM dd, yyyy HH:mm:ss");

    private DateUtils() {} // prevent instantiation

    public static String formatForDisplay(LocalDateTime dateTime) {
        return dateTime != null ? dateTime.format(DISPLAY_FORMAT) : "N/A";
    }

    public static boolean isWithinMinutes(LocalDateTime dateTime, int minutes) {
        return dateTime != null &&
               dateTime.isAfter(LocalDateTime.now().minusMinutes(minutes));
    }
}
