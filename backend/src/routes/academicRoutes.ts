import { Router } from 'express';
import {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  createSubject,
  getSubjects,
  updateSubject,
  deleteSubject,
  enrollStudent,
  getStudentEnrollments,
  logAttendance,
  getAttendanceBySubject,
  getMyAttendance,
  createExam,
  getExamsBySubject,
  publishResults,
  getMyMarks,
  getSubjectMarks,
} from '../controllers/academicController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect);

// Course Routes
router.post('/courses', authorize('admin'), createCourse);
router.get('/courses', getCourses);
router.get('/courses/:id', getCourseById);
router.put('/courses/:id', authorize('admin'), updateCourse);
router.delete('/courses/:id', authorize('admin'), deleteCourse);

// Subject Routes
router.post('/subjects', authorize('admin'), createSubject);
router.get('/subjects', getSubjects);
router.put('/subjects/:id', authorize('admin'), updateSubject);
router.delete('/subjects/:id', authorize('admin'), deleteSubject);

// Enrollment Routes
router.post('/enrollments', authorize('admin'), enrollStudent);
router.get('/enrollments/:studentId', getStudentEnrollments);

// Attendance Routes
router.post('/attendance', authorize('admin', 'staff'), logAttendance);
router.get('/attendance/subject/:subjectId', authorize('admin', 'staff'), getAttendanceBySubject);
router.get('/attendance/my', authorize('student'), getMyAttendance);

// Exam Routes
router.post('/exams', authorize('admin', 'staff'), createExam);
router.get('/exams/subject/:subjectId', getExamsBySubject);

// Marks Routes
router.post('/marks/publish', authorize('admin', 'staff'), publishResults);
router.get('/marks/my', authorize('student'), getMyMarks);
router.get('/marks/subject/:subjectId', authorize('admin', 'staff'), getSubjectMarks);

export default router;
