import { Socket } from 'socket.io';
import qs from 'qs';

const extractConversationId = (socket: Socket): string => {
  // first object is always empty
  // second object is always socket.io
  // third object is what client provides in the url
  const lessonIdUnparsed = socket?.request?.url?.split('/')[2];
  return qs.parse(lessonIdUnparsed?.replace('?', '') || '')[
    'conversation-id' as string
  ] as string;
};

const extractToken = (socket: Socket) => {
  return (
    socket.handshake?.headers?.authorization ||
    socket.handshake.auth?.access_token
  );
};

export { extractConversationId, extractToken };
