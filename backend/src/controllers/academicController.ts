import { Response } from 'express';
import mongoose from 'mongoose';
import { Course, Subject, Enrollment, Attendance, Exam, Mark } from '../models/Academics.js';
import { StudentProfile } from '../models/Profiles.js';
import { User } from '../models/User.js';
import { AuthRequest } from '../types/index.js';
import { sendEmail, getEmailTemplate } from '../services/emailService.js';

// --- COURSE MANAGEMENT (Admin only write, all read) ---
export const createCourse = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { code, name, description, durationMonths, department, subjects } = req.body;
    const course = await Course.create({ code, name, description, durationMonths, department, subjects });
    res.status(201).json({ message: 'Course created successfully', course });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getCourses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const courses = await Course.find().populate('subjects');
    res.status(200).json(courses);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getCourseById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const course = await Course.findById(req.params.id).populate('subjects');
    if (!course) {
      res.status(404).json({ message: 'Course not found' });
      return;
    }
    res.status(200).json(course);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const updateCourse = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!course) {
      res.status(404).json({ message: 'Course not found' });
      return;
    }
    res.status(200).json({ message: 'Course updated successfully', course });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteCourse = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) {
      res.status(404).json({ message: 'Course not found' });
      return;
    }
    res.status(200).json({ message: 'Course deleted successfully' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// --- SUBJECT MANAGEMENT (Admin write, staff/student read) ---
export const createSubject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { code, name, description, credits, lecturerId } = req.body;
    const subject = await Subject.create({ code, name, description, credits, lecturerId });
    res.status(201).json({ message: 'Subject created successfully', subject });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getSubjects = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const subjects = await Subject.find().populate('lecturerId', 'firstName lastName email');
    res.status(200).json(subjects);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const updateSubject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!subject) {
      res.status(404).json({ message: 'Subject not found' });
      return;
    }
    res.status(200).json({ message: 'Subject updated successfully', subject });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteSubject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const subject = await Subject.findByIdAndDelete(req.params.id);
    if (!subject) {
      res.status(404).json({ message: 'Subject not found' });
      return;
    }
    res.status(200).json({ message: 'Subject deleted successfully' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// --- STUDENT ENROLLMENTS (Admin enrolls, staff/student read) ---
export const enrollStudent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { studentId, courseId } = req.body;

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      res.status(400).json({ message: 'User is not a valid student' });
      return;
    }

    const course = await Course.findById(courseId);
    if (!course) {
      res.status(404).json({ message: 'Course not found' });
      return;
    }

    const enrollment = await Enrollment.create({ studentId, courseId });
    res.status(201).json({ message: 'Student enrolled in course successfully', enrollment });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getStudentEnrollments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { studentId } = req.params;
    const enrollments = await Enrollment.find({ studentId }).populate('courseId');
    res.status(200).json(enrollments);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// --- ATTENDANCE MANAGEMENT (Staff checks, Student/Staff read) ---
export const logAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { studentId, subjectId, date, status } = req.body;
    const checkedBy = req.user?._id;

    if (!checkedBy) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    // Check if attendance already exists for this date and student/subject
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    let attendance = await Attendance.findOne({
      studentId,
      subjectId,
      date: { $gte: startOfDay, $lte: endOfDay },
    });

    if (attendance) {
      attendance.status = status;
      attendance.checkedBy = checkedBy;
      await attendance.save();
    } else {
      attendance = await Attendance.create({
        studentId,
        subjectId,
        date: new Date(date),
        status,
        checkedBy,
      });
    }

    // Attendance Warning triggers if percentage falls below 75%
    if (status === 'absent') {
      const student = await User.findById(studentId);
      const subject = await Subject.findById(subjectId);
      if (student && subject) {
        const totalClasses = await Attendance.countDocuments({ studentId, subjectId });
        const attended = await Attendance.countDocuments({
          studentId,
          subjectId,
          status: { $in: ['present', 'late'] },
        });
        const percentage = totalClasses > 0 ? (attended / totalClasses) * 100 : 100;
        
        if (percentage < 75) {
          const warningTemplate = getEmailTemplate('attendanceWarning', {
            name: `${student.firstName} ${student.lastName}`,
            subjectName: subject.name,
            percentage: percentage.toFixed(1),
          });
          await sendEmail(student.email, warningTemplate.subject, warningTemplate.html);
        }
      }
    }

    res.status(200).json({ message: 'Attendance recorded successfully', attendance });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getAttendanceBySubject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { subjectId } = req.params;
    const { date } = req.query;

    const query: any = { subjectId };
    if (date) {
      const startOfDay = new Date(date as string);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date as string);
      endOfDay.setHours(23, 59, 59, 999);
      query.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const attendance = await Attendance.find(query).populate('studentId', 'firstName lastName email');
    res.status(200).json(attendance);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getMyAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const studentId = req.user?._id;
    if (!studentId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const attendance = await Attendance.find({ studentId }).populate('subjectId', 'code name');
    res.status(200).json(attendance);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// --- GRADING / MARKS MANAGEMENT (Staff writes, Student reads) ---
export const createExam = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { subjectId, title, type, date, totalMarks, weightage } = req.body;
    const exam = await Exam.create({ subjectId, title, type, date, totalMarks, weightage });
    res.status(201).json({ message: 'Exam entry created successfully', exam });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getExamsBySubject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { subjectId } = req.params;
    const exams = await Exam.find({ subjectId });
    res.status(200).json(exams);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// Calculate Grade Helper
const calculateGrade = (marks: number, total: number): string => {
  const percent = (marks / total) * 100;
  if (percent >= 85) return 'A+';
  if (percent >= 75) return 'A';
  if (percent >= 65) return 'B';
  if (percent >= 55) return 'C';
  if (percent >= 45) return 'D';
  return 'F';
};

export const publishResults = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { studentId, examId, subjectId, marksObtained, remarks } = req.body;
    const gradedBy = req.user?._id;

    if (!gradedBy) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const exam = await Exam.findById(examId);
    if (!exam) {
      res.status(404).json({ message: 'Exam not found' });
      return;
    }

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      res.status(404).json({ message: 'Subject not found' });
      return;
    }

    const grade = calculateGrade(marksObtained, exam.totalMarks);

    let mark = await Mark.findOne({ studentId, examId });
    if (mark) {
      mark.marksObtained = marksObtained;
      mark.grade = grade;
      mark.remarks = remarks;
      mark.gradedBy = gradedBy;
      await mark.save();
    } else {
      mark = await Mark.create({
        studentId,
        examId,
        subjectId,
        marksObtained,
        grade,
        remarks,
        gradedBy,
      });
    }

    // Send email to student
    const student = await User.findById(studentId);
    if (student) {
      const template = getEmailTemplate('resultPublished', {
        name: `${student.firstName} ${student.lastName}`,
        subjectName: subject.name,
        subjectCode: subject.code,
        examTitle: exam.title,
        grade,
        marks: marksObtained,
        totalMarks: exam.totalMarks,
      });
      await sendEmail(student.email, template.subject, template.html);
    }

    // Recalculate GPA on StudentProfile
    await recalculateStudentGPA(studentId.toString());

    res.status(200).json({ message: 'Result published successfully', mark });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// Recalculate GPA helper
const recalculateStudentGPA = async (studentId: string): Promise<void> => {
  const marks = await Mark.find({ studentId }).populate('examId');
  if (marks.length === 0) return;

  // Simple GPA calculation: A+=4.0, A=4.0, B=3.0, C=2.0, D=1.0, F=0.0
  let totalPoints = 0;
  marks.forEach((m: any) => {
    switch (m.grade) {
      case 'A+':
      case 'A':
        totalPoints += 4;
        break;
      case 'B':
        totalPoints += 3;
        break;
      case 'C':
        totalPoints += 2;
        break;
      case 'D':
        totalPoints += 1;
        break;
      default:
        totalPoints += 0;
    }
  });

  const averageGPA = totalPoints / marks.length;
  await StudentProfile.findOneAndUpdate(
    { userId: new mongoose.Types.ObjectId(studentId) },
    { currentGPA: averageGPA, totalCredits: marks.length * 3 } // Mock credits per exam subject
  );
};

export const getMyMarks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const studentId = req.user?._id;
    if (!studentId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const marks = await Mark.find({ studentId })
      .populate('subjectId', 'code name')
      .populate('examId', 'title type totalMarks weightage');
    res.status(200).json(marks);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getSubjectMarks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { subjectId } = req.params;
    const marks = await Mark.find({ subjectId })
      .populate('studentId', 'firstName lastName email')
      .populate('examId', 'title totalMarks');
    res.status(200).json(marks);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
