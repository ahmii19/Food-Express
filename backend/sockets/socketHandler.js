const jwt = require('jsonwebtoken');
const User = require('../models/User');

const onlineUsers = new Map();

let ioInstance;

const getIO = () => ioInstance;

const socketHandler = (io) => {
  ioInstance = io;
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.query.auth_token;
      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      const user = await User.findById(decoded.id).select('-password');

      if (!user) {
        return next(new Error('User not found'));
      }

      if (user.isBlocked) {
        return next(new Error('Account is blocked'));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    const user = socket.user;
    const userId = user._id.toString();

    onlineUsers.set(userId, socket.id);
    socket.join(`user_${userId}`);

    socket.on('disconnect', () => {
      onlineUsers.delete(userId);
    });
  });
};

const emitNewOrder = (userId, order) => {
  if (ioInstance) ioInstance.to(`user_${userId}`).emit('new_order', order);
};

const emitOrderUpdate = (userId, order) => {
  if (ioInstance) ioInstance.to(`user_${userId}`).emit('order_updated', order);
};

const emitNotification = (userId, notification) => {
  if (ioInstance) ioInstance.to(`user_${userId}`).emit('notification', notification);
};

const emitNewFood = (food) => {
  if (ioInstance) ioInstance.emit('new_food', food);
};

module.exports = {
  socketHandler,
  emitNewFood,
  emitNewOrder,
  emitOrderUpdate,
  emitNotification,
};