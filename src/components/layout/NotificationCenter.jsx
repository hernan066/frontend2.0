import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bell } from "lucide-react";
import {
  useGetNotificationsQuery,
  useMarkAllAsReadMutation,
  useMarkAsReadMutation,
} from "@/api/notificationApi";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

export const NotificationCenter = () => {
  const { data, isLoading } = useGetNotificationsQuery(undefined, {
    pollingInterval: 60000, // Poll every minute
  }); // Remove pollingInterval if using sockets later
  const [markAsRead] = useMarkAsReadMutation();
  const [markAllAsRead] = useMarkAllAsReadMutation();

  const notifications = data?.notifications || [];
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAsRead = async (id) => {
    // Optimistic update logic is handled by RTK tags invalidation usually,
    // or manual cache update. For now simply calling existing mutation
    await markAsRead(id);
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative rounded-full text-zinc-400 hover:text-primary"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-zinc-950" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[380px] p-0 border-zinc-800 bg-zinc-950 text-zinc-100 shadow-xl"
      >
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <div>
            <h4 className="text-sm font-semibold">Notificaciones</h4>
            <p className="text-xs text-zinc-500">
              Tienes {unreadCount} mensajes sin leer
            </p>
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-primary hover:text-primary/80 h-auto p-1"
              onClick={handleMarkAllAsRead}
            >
              Marcar todo leído
            </Button>
          )}
        </div>
        <ScrollArea className="h-[350px]">
          {isLoading ? (
            <div className="flex items-center justify-center h-[200px] text-zinc-500">
              Cargando...
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[200px] text-zinc-500 gap-2">
              <Bell className="h-8 w-8 opacity-20" />
              <p className="text-sm">No tienes notificaciones</p>
            </div>
          ) : (
            <div className="flex flex-col">
              {notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`flex gap-3 p-4 border-b border-zinc-800/50 hover:bg-zinc-900/50 transition-colors cursor-pointer ${
                    !notification.isRead ? "bg-zinc-900/20" : ""
                  }`}
                  onClick={() =>
                    !notification.isRead && handleMarkAsRead(notification._id)
                  }
                >
                  <div
                    className={`mt-1 h-2 w-2 rounded-full flex-shrink-0 ${!notification.isRead ? "bg-primary" : "bg-transparent"}`}
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <p
                        className={`text-sm font-medium leading-none ${!notification.isRead ? "text-zinc-100" : "text-zinc-400"}`}
                      >
                        {notification.title}
                      </p>
                      <span className="text-[10px] text-zinc-500 capitalize">
                        {formatDistanceToNow(new Date(notification.createdAt), {
                          addSuffix: true,
                          locale: es,
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 leading-snug">
                      {notification.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
};
