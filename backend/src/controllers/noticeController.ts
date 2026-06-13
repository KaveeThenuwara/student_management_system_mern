import { Response } from 'express';
import { Notice, Announcement, Notification } from '../models/Interactions.js';
import { Timetable, Payment, ActivityLog } from '../models/Management.js';
import { User } from '../models/User.js';
import { AuthRequest } from '../types/index.js';

// --- ANNOUNCEMENTS ---
export const createAnnouncement = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, content } = req.body;
    const createdBy = req.user?._id;
    if (!createdBy) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const announcement = await Announcement.create({ title, content, createdBy });
    res.status(201).json({ message: 'Announcement published successfully', announcement });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getAnnouncements = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const announcements = await Announcement.find()
      .populate('createdBy', 'firstName lastName')
      .sort({ createdAt: -1 });
    res.status(200).json(announcements);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// --- TIMETABLES ---
export const createTimetable = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { courseId, subjectId, dayOfWeek, startTime, endTime, roomNumber, lecturerId } = req.body;
    const entry = await Timetable.create({
      courseId,
      subjectId,
      dayOfWeek,
      startTime,
      endTime,
      roomNumber,
      lecturerId,
    });
    res.status(201).json({ message: 'Timetable entry added successfully', entry });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getTimetables = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { courseId } = req.params;
    const timetable = await Timetable.find({ courseId })
      .populate('subjectId', 'code name')
      .populate('lecturerId', 'firstName lastName');
    res.status(200).json(timetable);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// --- PAYMENTS ---
export const createPayment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { studentId, amount, type, referenceId } = req.body;
    const payment = await Payment.create({
      studentId,
      amount,
      type,
      referenceId,
      status: 'completed',
    });
    res.status(201).json({ message: 'Payment recorded successfully', payment });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getPayments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { studentId } = req.params;
    const payments = await Payment.find({ studentId });
    res.status(200).json(payments);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// --- NOTIFICATIONS ---
export const getMyNotifications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const recipientId = req.user?._id;
    if (!recipientId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const notifications = await Notification.find({ recipientId }).sort({ createdAt: -1 });
    res.status(200).json(notifications);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const markNotificationAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByIdAndUpdate(id, { isRead: true }, { new: true });
    res.status(200).json(notification);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// --- USER MANAGEMENT (Admin Only) ---
export const getAllUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    let users;
    if (req.user?.role === 'staff') {
      users = await User.find({ role: 'student' }).sort({ createdAt: -1 });
    } else {
      users = await User.find().sort({ createdAt: -1 });
    }
    res.status(200).json(users);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const updateUserStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    const { status } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    if (req.user?.role === 'staff' && user.role !== 'student') {
      res.status(403).json({ message: 'Staff can only modify student accounts' });
      return;
    }

    user.status = status;
    await user.save();

    res.status(200).json({ message: `User status changed to ${status}`, user });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const updateUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    const { firstName, lastName, email, role, phone, address, gender } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    if (req.user?.role === 'staff') {
      if (user.role !== 'student' || role !== 'student') {
        res.status(403).json({ message: 'Staff can only modify student accounts' });
        return;
      }
    }

    user.firstName = firstName || user.firstName;
    user.lastName = lastName || user.lastName;
    user.email = email || user.email;
    user.role = role || user.role;
    user.phone = phone || user.phone;
    user.address = address || user.address;
    user.gender = gender || user.gender;

    await user.save();
    res.status(200).json({ message: 'User details updated successfully', user });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
