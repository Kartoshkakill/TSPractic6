// =========================
// ENUMS
// =========================

enum StudentStatus {
    Active = "Active",
    Academic_Leave = "Academic_Leave",
    Graduated = "Graduated",
    Expelled = "Expelled"
}

enum CourseType {
    Mandatory = "Mandatory",
    Optional = "Optional",
    Special = "Special"
}

enum Semester {
    First = "First",
    Second = "Second"
}

enum GradeValue {
    Excellent = 5,
    Good = 4,
    Satisfactory = 3,
    Unsatisfactory = 2
}

enum Faculty {
    Computer_Science = "Computer_Science",
    Economics = "Economics",
    Law = "Law",
    Engineering = "Engineering"
}

// =========================
// INTERFACES
// =========================

interface Student {
    id: number;
    fullName: string;
    faculty: Faculty;
    year: number;
    status: StudentStatus;
    enrollmentDate: Date;
    groupNumber: string;
}

interface Course {
    id: number;
    name: string;
    type: CourseType;
    credits: number;
    semester: Semester;
    faculty: Faculty;
    maxStudents: number;
}

interface StudentGrade {
    studentId: number;
    courseId: number;
    grade: GradeValue;
    date: Date;
    semester: Semester;
}

// =========================
// MAIN CLASS
// =========================

class UniversityManagementSystem {

    private students: Student[] = [];
    private courses: Course[] = [];
    private registrations: { studentId: number; courseId: number }[] = [];
    private grades: StudentGrade[] = [];

    private studentCounter: number = 1;

    /**
     * Додає нового студента в систему
     */
    enrollStudent(student: Omit<Student, "id">): Student {
        const newStudent: Student = {
            ...student,
            id: this.studentCounter++
        };
        this.students.push(newStudent);
        return newStudent;
    }

    /**
     * Реєструє студента на курс
     */
    registerForCourse(studentId: number, courseId: number): void {
        const student = this.students.find(s => s.id === studentId);
        const course = this.courses.find(c => c.id === courseId);

        if (!student) throw new Error("Student not found");
        if (!course) throw new Error("Course not found");

        if (student.faculty !== course.faculty) {
            throw new Error("Student cannot join a course from another faculty");
        }

        const enrolledCount = this.registrations.filter(r => r.courseId === courseId).length;
        if (enrolledCount >= course.maxStudents) {
            throw new Error("Course is full");
        }

        // Перевірка чи не зареєстрований уже
        const exists = this.registrations.some(
            r => r.studentId === studentId && r.courseId === courseId
        );

        if (exists) {
            throw new Error("Student already registered for this course");
        }

        this.registrations.push({ studentId, courseId });
    }

    /**
     * Виставляє студенту оцінку з курсу
     */
    setGrade(studentId: number, courseId: number, grade: GradeValue): void {
        const isRegistered = this.registrations.some(
            r => r.studentId === studentId && r.courseId === courseId
        );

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
    updateStudentStatus(studentId: number, newStatus: StudentStatus): void {
        const student = this.students.find(s => s.id === studentId);
        if (!student) throw new Error("Student not found");

        // Валідація
        if (student.status === StudentStatus.Expelled && newStatus !== StudentStatus.Expelled) {
            throw new Error("Expelled students cannot change status");
        }

        student.status = newStatus;
    }

    /**
     * Повертає список студентів певного факультету
     */
    getStudentsByFaculty(faculty: Faculty): Student[] {
        return this.students.filter(s => s.faculty === faculty);
    }

    /**
     * Повертає оцінки студента
     */
    getStudentGrades(studentId: number): StudentGrade[] {
        return this.grades.filter(g => g.studentId === studentId);
    }

    /**
     * Курси доступні для факультету та семестру
     */
    getAvailableCourses(faculty: Faculty, semester: Semester): Course[] {
        return this.courses.filter(
            c => c.faculty === faculty && c.semester === semester
        );
    }

    /**
     * Обчислює середній бал студента
     */
    calculateAverageGrade(studentId: number): number {
        const studentGrades = this.getStudentGrades(studentId);
        if (studentGrades.length === 0) return 0;

        const sum = studentGrades.reduce((a, g) => a + g.grade, 0);
        return sum / studentGrades.length;
    }

    /**
     * Повертає список відмінників по факультету
     */
    getTopStudents(faculty: Faculty): Student[] {
        return this.students.filter(s => {
            const grades = this.getStudentGrades(s.id);
            if (grades.length === 0) return false;
            const avg = this.calculateAverageGrade(s.id);
            return avg >= 4.5; // поріг відмінника
        }).filter(s => s.faculty === faculty);
    }

    // =========================
    // Додаткові методи (опціонально)
    // =========================

    addCourse(course: Course): void {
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
