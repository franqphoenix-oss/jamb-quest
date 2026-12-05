import { useEffect } from "react";
import * as Notifications from "expo-notifications";

import { recordNotification } from "./notificationInboxService";

export function NotificationListener() {
  useEffect(() => {
    const receivedSubscription = Notifications.addNotificationReceivedListener(
      (notification) => {
        void recordNotification(notification).catch((error) => {
          console.error("Unable to save received notification:", error);
        });
      },
    );

    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener((response) => {
        void recordNotification(response.notification).catch((error) => {
          console.error("Unable to save opened notification:", error);
        });
      });

    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (response) {
          return recordNotification(response.notification);
        }
      })
      .catch((error) => {
        console.error(
          "Unable to process the last notification response:",
          error,
        );
      });

    return () => {
      receivedSubscription.remove();
      responseSubscription.remove();
    };
  }, []);

  return null;
}
