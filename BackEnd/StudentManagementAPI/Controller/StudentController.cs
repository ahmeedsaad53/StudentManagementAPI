using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using StudentManagementAPI.Date;
using StudentManagementAPI.Dto;

namespace StudentManagementAPI.Controller
{
    [Route("api/[controller]")]
    [ApiController]
    public class StudentController : ControllerBase
    {
        private readonly AppDbContext _Context;

        public StudentController(AppDbContext Context)
        {
            _Context = Context;
        }


        [HttpPost]
        [Authorize]
        public IActionResult AddStudent(StudentDTO studentDto)
        {
            var student = new Student
            {
                Name = studentDto.Name,
                GroupId = studentDto.GroupId,
                phone = studentDto.phone,
                ParentPhone = studentDto.parentphone,
                GradeId = studentDto.GradeId,
                JoinDate = DateTime.Now
            };

            _Context.Students.Add(student);
            _Context.SaveChanges();

            return Ok(student);
        }

        [HttpPut("{id}")]
        [Authorize]
        public IActionResult UpdateStudent(int id, StudentDTO studentDto)
        {
            var student = _Context.Students.FirstOrDefault(s => s.Id == id);

            if (student == null)
                return NotFound();

            student.Name = studentDto.Name;
            student.GroupId = studentDto.GroupId;
            student.phone = studentDto.phone;
            student.ParentPhone = studentDto.parentphone;
            student.GradeId = studentDto.GradeId;

            _Context.SaveChanges();

            return Ok(student);
        }

        [HttpDelete("{id}")]
        [Authorize]
        public IActionResult DeleteStudent(int id)
        {
            var student = _Context.Students.FirstOrDefault(s => s.Id == id);

            if (student == null)
                return NotFound();

            _Context.Students.Remove(student);
            _Context.SaveChanges();

            return Ok(student);
        }
        [HttpGet("details/{id}")]
        [Authorize]
        public IActionResult GetStudentDetails(int id)
        {
            var schoolMonths = new List<int> { 8, 9, 10, 11, 12, 1, 2, 3, 4, 5 };
            var currentMonth = DateTime.Now.Month;

            var currentMonthIndex = schoolMonths.IndexOf(currentMonth);

            var months = currentMonthIndex >= 0
                ? schoolMonths.Take(currentMonthIndex + 1).ToList()
                : schoolMonths;

            var student = _Context.Students
                .Where(s => s.Id == id)
                .Select(s => new
                {
                    s.Id,
                    s.Name,
                    Phone = s.phone,
                    s.ParentPhone,
                    s.GradeId,
                    s.GroupId
                })
                .FirstOrDefault();

            if (student == null)
                return NotFound("Student not found");

            var attendance = _Context.Attendances
                .Where(a => a.StudentId == id)
                .OrderByDescending(a => a.Date)
                .Select(a => new AttendanceDTO
                {
                    Id = a.Id,
                    StudentId = a.StudentId,
                    Date = a.Date,
                    IsPresent = a.IsPresent
                })
                .ToList();

            var studentPayments = _Context.Payments
                .Where(p => p.StudentId == id)
                .ToList();

            var payments = months.Select(month =>
            {
                var paidPayment = studentPayments
                    .FirstOrDefault(p => p.Month == month && p.IsPaid);

                return new MonthPaymentDTO
                {
                    Month = month,
                    IsPaid = paidPayment != null,
                    Amount = paidPayment?.Amount ?? 0,
                    PaidAt = paidPayment?.PaidAt
                };
            }).ToList();

            var result = new StudentDetailsDTO
            {
                Id = student.Id,
                Name = student.Name,
                Phone = student.Phone,
                ParentPhone = student.ParentPhone,
                GradeId = student.GradeId,
                GroupId = student.GroupId,
                Attendance = attendance,
                Payments = payments
            };

            return Ok(result);
        }

        [HttpGet("{id}")]
        [Authorize]
        public IActionResult GetStudent(int id)
        {
            var student = _Context.Students
                .Where(s => s.Id == id)
                .Select(s => new StudentDTO
                {
                    Id = s.Id,
                    Name = s.Name,
                    phone = s.phone,
                    parentphone = s.ParentPhone,
                    GradeId = s.GradeId,
                    GroupId = s.GroupId
                })
                .FirstOrDefault();

            if (student == null)
                return NotFound();

            return Ok(student);
        }

        [HttpGet]
        [Authorize]
        public IActionResult GetAllStudents()
        {
            var students = _Context.Students
                .Select(s => new StudentDTO
                {
                    Id = s.Id,
                    Name = s.Name,
                    phone = s.phone,
                    parentphone = s.ParentPhone,
                    GradeId = s.GradeId,
                    GroupId = s.GroupId
                })
                .ToList();

            return Ok(students);
        }
    }
}