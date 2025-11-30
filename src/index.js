"use strict";
// =========================
// ENUMS
// =========================
Object.defineProperty(exports, "__esModule", { value: true });
var StudentStatus;
(function (StudentStatus) {
    StudentStatus["Active"] = "Active";
    StudentStatus["Academic_Leave"] = "Academic_Leave";
    StudentStatus["Graduated"] = "Graduated";
    StudentStatus["Expelled"] = "Expelled";
})(StudentStatus || (StudentStatus = {}));
var CourseType;
(function (CourseType) {
    CourseType["Mandatory"] = "Mandatory";
    CourseType["Optional"] = "Optional";
    CourseType["Special"] = "Special";
})(CourseType || (CourseType = {}));
var Semester;
(function (Semester) {
    Semester["First"] = "First";
    Semester["Second"] = "Second";
})(Semester || (Semester = {}));
var GradeValue;
(function (GradeValue) {
    GradeValue[GradeValue["Excellent"] = 5] = "Excellent";
    GradeValue[GradeValue["Good"] = 4] = "Good";
    GradeValue[GradeValue["Satisfactory"] = 3] = "Satisfactory";
    GradeValue[GradeValue["Unsatisfactory"] = 2] = "Unsatisfactory";
})(GradeValue || (GradeValue = {}));
var Faculty;
(function (Faculty) {
    Faculty["Computer_Science"] = "Computer_Science";
    Faculty["Economics"] = "Economics";
    Faculty["Law"] = "Law";
    Faculty["Engineering"] = "Engineering";
})(Faculty || (Faculty = {}));
// =========================
// MAIN CLASS
// =========================
class UniversityManagementSystem {
    students = [];
    courses = [];
    registrations = [];
    grades = [];
    studentCounter = 1;
    /**
     * Додає нового студента в систему
     */
    enrollStudent(student) {
        const newStudent = {
            ...student,
            id: this.studentCounter++
        };
        this.students.push(newStudent);
        return newStudent;
    }
    /**
     * Реєструє студента на курс
     */
    registerForCourse(studentId, courseId) {
        const student = this.students.find(s => s.id === studentId);
        const course = this.courses.find(c => c.id === courseId);
        if (!student)
            throw new Error("Student not found");
        if (!course)
            throw new Error("Course not found");
        if (student.faculty !== course.faculty) {
            throw new Error("Student cannot join a course from another faculty");
        }
        const enrolledCount = this.registrations.filter(r => r.courseId === courseId).length;
        if (enrolledCount >= course.maxStudents) {
            throw new Error("Course is full");
        }
        // Перевірка чи не зареєстрований уже
        const exists = this.registrations.some(r => r.studentId === studentId && r.courseId === courseId);
        if (exists) {
            throw new Error("Student already registered for this course");
        }
        this.registrations.push({ studentId, courseId });
    }
    /**
     * Виставляє студенту оцінку з курсу
     */
    setGrade(studentId, courseId, grade) {
        const isRegistered = this.registrations.some(r => r.studentId === studentId && r.courseId === courseId);
        if (!isRegistered) {
            throw new Error("Student is not registered for this course");
        }
        this.grades.push({
            studentId,
            courseId,
            grade,
            date: new Date(),
            semester: Semester.First // або Second — залежно від логіки
        });
    }
    /**
     * Змінює статус студента з валідацією
     */
    updateStudentStatus(studentId, newStatus) {
        const student = this.students.find(s => s.id === studentId);
        if (!student)
            throw new Error("Student not found");
        // Валідація
        if (student.status === StudentStatus.Expelled && newStatus !== StudentStatus.Expelled) {
            throw new Error("Expelled students cannot change status");
        }
        student.status = newStatus;
    }
    /**
     * Повертає список студентів певного факультету
     */
    getStudentsByFaculty(faculty) {
        return this.students.filter(s => s.faculty === faculty);
    }
    /**
     * Повертає оцінки студента
     */
    getStudentGrades(studentId) {
        return this.grades.filter(g => g.studentId === studentId);
    }
    /**
     * Курси доступні для факультету та семестру
     */
    getAvailableCourses(faculty, semester) {
        return this.courses.filter(c => c.faculty === faculty && c.semester === semester);
    }
    /**
     * Обчислює середній бал студента
     */
    calculateAverageGrade(studentId) {
        const studentGrades = this.getStudentGrades(studentId);
        if (studentGrades.length === 0)
            return 0;
        const sum = studentGrades.reduce((a, g) => a + g.grade, 0);
        return sum / studentGrades.length;
    }
    /**
     * Повертає список відмінників по факультету
     */
    getTopStudents(faculty) {
        return this.students.filter(s => {
            const grades = this.getStudentGrades(s.id);
            if (grades.length === 0)
                return false;
            const avg = this.calculateAverageGrade(s.id);
            return avg >= 4.5; // поріг відмінника
        }).filter(s => s.faculty === faculty);
    }
    // =========================
    // Додаткові методи (опціонально)
    // =========================
    addCourse(course) {
        this.courses.push(course);
    }
}
// =========================
// DEMO
// =========================
const ums = new UniversityManagementSystem();
// додамо курси
ums.addCourse({
    id: 1,
    name: "Алгоритми",
    type: CourseType.Mandatory,
    credits: 5,
    semester: Semester.First,
    faculty: Faculty.Computer_Science,
    maxStudents: 2
});
ums.addCourse({
    id: 2,
    name: "Економетрія",
    type: CourseType.Special,
    credits: 4,
    semester: Semester.First,
    faculty: Faculty.Economics,
    maxStudents: 50
});
// додамо студентів
const st1 = ums.enrollStudent({
    fullName: "Іван Петренко",
    faculty: Faculty.Computer_Science,
    year: 1,
    status: StudentStatus.Active,
    enrollmentDate: new Date(),
    groupNumber: "CS-12"
});
const st2 = ums.enrollStudent({
    fullName: "Марія Коваленко",
    faculty: Faculty.Computer_Science,
    year: 1,
    status: StudentStatus.Active,
    enrollmentDate: new Date(),
    groupNumber: "CS-12"
});
// зареєструємо на курс
ums.registerForCourse(st1.id, 1);
ums.registerForCourse(st2.id, 1);
// виставимо оцінки
ums.setGrade(st1.id, 1, GradeValue.Excellent);
ums.setGrade(st2.id, 1, GradeValue.Good);
// перевірка середнього
console.log("Average st1:", ums.calculateAverageGrade(st1.id));
console.log("Top students CS:", ums.getTopStudents(Faculty.Computer_Science));
//# sourceMappingURL=index.js.map