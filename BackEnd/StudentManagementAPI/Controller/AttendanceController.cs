using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentManagementAPI.Date;
using StudentManagementAPI.Dto;
using System.Globalization;

namespace StudentManagementAPI.Controller
{
    [Route("api/[controller]")]
    [ApiController]
    public class AttendanceController : ControllerBase
    {
        private readonly AppDbContext _Context;
        public AttendanceController(AppDbContext Context)
        {
            _Context = Context;
        }
        [HttpPost]
        [Authorize]
        public IActionResult AddAttendance(AttendanceDTO attendance)
        {
            var student = _Context.Students
                .FirstOrDefault(s => s.Id == attendance.StudentId);

            if (student == null)
                return BadRequest("Student not found");

            var group = _Context.Groups
                .FirstOrDefault(g => g.Id == student.GroupId);

            if (group == null)
                return BadRequest("Group not found");

            //  split allowed days
            var groupDays = group.Days.Split(",");

            var attendanceDay = attendance.Date.DayOfWeek.ToString();

            // check if valid class day
            if (!groupDays.Contains(attendanceDay))
            {
                return BadRequest("No class on this day for this group");
            }

            // prevent duplicate
            var exists = _Context.Attendances.Any(a =>
                a.StudentId == attendance.StudentId &&
                a.Date.Date == attendance.Date.Date);

            if (exists)
                return BadRequest("Attendance already recorded");

            var attendanceModel = new Attendance
            {
                StudentId = attendance.StudentId,
                Date = attendance.Date,
                IsPresent = attendance.IsPresent
            };

            _Context.Attendances.Add(attendanceModel);
            _Context.SaveChanges();

           
            return Ok(new AttendanceDTO
            {
                Id = attendanceModel.Id,
                StudentId = attendanceModel.StudentId,
                Date = attendanceModel.Date,
                IsPresent = attendanceModel.IsPresent
            });
        }
        [HttpPut("{id}")]
        [Authorize]
        public IActionResult UpdateAttendance(int id, AttendanceDTO attendance)
        {
            var attendanceModel = _Context.Attendances.FirstOrDefault(a => a.Id == id);
            if (attendanceModel == null)
            {
                return NotFound();
            }
            attendanceModel.IsPresent = attendance.IsPresent;
            _Context.SaveChanges();
            return Ok(new AttendanceDTO
            {
                Id = attendanceModel.Id,
                StudentId = attendanceModel.StudentId,
                Date = attendanceModel.Date,
                IsPresent = attendanceModel.IsPresent
            });
        }
        [HttpGet("{id}")]
        [Authorize]
        public IActionResult GetAttendance(int id)
        {
            var attendance = _Context.Attendances.FirstOrDefault(a => a.Id == id);
            if (attendance == null)
            {
                return NotFound();
            }
            return Ok(new AttendanceDTO
            {
                Id = attendance.Id,
                StudentId = attendance.StudentId,
                Date = attendance.Date,
                IsPresent = attendance.IsPresent
            });
        }

        [HttpDelete("{id}")]
        [Authorize]
        public IActionResult DeleteAttendance(int id)
        {
            var attendance = _Context.Attendances.FirstOrDefault(a => a.Id == id);
            if (attendance == null)
            {
                return NotFound();
            }
            _Context.Attendances.Remove(attendance);
            _Context.SaveChanges();
            
            return Ok(new AttendanceDTO
            {
                Id = attendance.Id,
                StudentId = attendance.StudentId,
                Date = attendance.Date,
                IsPresent = attendance.IsPresent
            });
        }
        [HttpGet("student/{studentId}")]
        [Authorize]
        public IActionResult GetStudentAttendance(int studentId)
        {
            var attendance = _Context.Attendances
                .Where(a => a.StudentId == studentId)
                .Select(a => new AttendanceDTO
                {
                    Id = a.Id,
                    StudentId = a.StudentId,
                    Date = a.Date,
                    IsPresent = a.IsPresent
                })
                .ToList();

            return Ok(attendance);
        }

        [HttpGet("date/{date}")]
        [Authorize]
        public IActionResult GetByDate(string date)
        {
            DateTime parsedDate = DateTime.ParseExact(
                date,
                "d-M-yyyy",
                CultureInfo.InvariantCulture
            );

            var nextDay = parsedDate.Date.AddDays(1);

            var attendance = _Context.Attendances
                .Where(a => a.Date >= parsedDate.Date && a.Date < nextDay)
                .Select(a => new AttendanceDTO
                {
                    Id = a.Id,
                    StudentId = a.StudentId,
                    Date = a.Date.Date,
                    IsPresent = a.IsPresent
                })
                .ToList();

            return Ok(attendance);
        }

        [HttpGet("today")]
        [Authorize]
        public IActionResult Today()
        {
            var today = DateTime.Today;

            var attendance = _Context.Attendances
                .Where(a => a.Date.Date == today)
                .Select(a => new AttendanceDTO
                {
                    Id = a.Id,
                    StudentId = a.StudentId,
                    Date = a.Date,
                    IsPresent = a.IsPresent
                })
                .ToList();

            return Ok(attendance);
        }
        [HttpGet("group/{groupId}/date/{date}")]
        [Authorize]
        public IActionResult GetGroupAttendanceByDate(int groupId, string date)
        {
            var parsedDate = DateTime.ParseExact(
                date,
                "d-M-yyyy",
                CultureInfo.InvariantCulture
            );

            var students = _Context.Students
                .Where(s => s.GroupId == groupId)
                .ToList();

            var attendance = _Context.Attendances
                .Where(a =>
                    a.Date.Date == parsedDate.Date &&
                    students.Select(s => s.Id).Contains(a.StudentId))
                .ToList();

            var result = students.Select(student =>
            {
                var record = attendance.FirstOrDefault(a => a.StudentId == student.Id);

                return new
                {
                    StudentId = student.Id,
                    StudentName = student.Name,
                    student.phone,
                    student.GroupId,
                    AttendanceId = record?.Id,
                    IsPresent = record?.IsPresent,
                    Status = record == null
                        ? "Pending"
                        : record.IsPresent ? "Present" : "Absent"
                };
            });

            return Ok(result);
        }
        [HttpGet("daily-report/{date}")]
        [Authorize]
        public IActionResult DailyReport(string date)
        {
            var parsedDate = DateTime.ParseExact(
                date,
                "d-M-yyyy",
                CultureInfo.InvariantCulture
            );

            var records = _Context.Attendances
                .Include(a => a.Student)
                .Where(a => a.Date.Date == parsedDate.Date)
                .Select(a => new
                {
                    a.Id,
                    a.StudentId,
                    StudentName = a.Student.Name,
                    a.Date,
                    a.IsPresent
                })
                .ToList();

            return Ok(new
            {
                Date = parsedDate.Date,
                Present = records.Where(r => r.IsPresent).ToList(),
                Absent = records.Where(r => !r.IsPresent).ToList(),
                PresentCount = records.Count(r => r.IsPresent),
                AbsentCount = records.Count(r => !r.IsPresent)
            });
        }
        [HttpGet("monthly-absence-report")]
        [Authorize]
        public IActionResult MonthlyAbsenceReport(int groupId, int month, int year)
        {
            var students = _Context.Students
                .Where(s => s.GroupId == groupId)
                .ToList();

            var studentIds = students.Select(s => s.Id).ToList();

            var absences = _Context.Attendances
                .Where(a =>
                    studentIds.Contains(a.StudentId) &&
                    a.Date.Month == month &&
                    a.Date.Year == year &&
                    !a.IsPresent)
                .ToList();

            var report = students.Select(student => new MonthlyAbsenceReportDTO
            {
                StudentId = student.Id,
                StudentName = student.Name,
                TotalAbsentDays = absences.Count(a => a.StudentId == student.Id),
                AbsentDates = absences
                    .Where(a => a.StudentId == student.Id)
                    .Select(a => a.Date.Date)
                    .ToList()
            });

            return Ok(report);
        }
        [HttpPost("bulk")]
        [Authorize]
        public IActionResult BulkAttendance(BulkAttendanceDTO dto)
        {
            var group = _Context.Groups.FirstOrDefault(g => g.Id == dto.GroupId);

            if (group == null)
                return BadRequest("Group not found");

            var groupDays = group.Days
                .Split(",")
                .Select(d => d.Trim())
                .ToList();

            var attendanceDay = dto.Date.DayOfWeek.ToString();

            if (!groupDays.Contains(attendanceDay))
                return BadRequest("No class on this day for this group");

            var students = _Context.Students
                .Where(s => s.GroupId == dto.GroupId)
                .ToList();

            foreach (var student in students)
            {
                var existing = _Context.Attendances.FirstOrDefault(a =>
                    a.StudentId == student.Id &&
                    a.Date.Date == dto.Date.Date);

                if (existing != null)
                {
                    existing.IsPresent = dto.IsPresent;
                }
                else
                {
                    _Context.Attendances.Add(new Attendance
                    {
                        StudentId = student.Id,
                        Date = dto.Date,
                        IsPresent = dto.IsPresent
                    });
                }
            }

            _Context.SaveChanges();

            return Ok("Bulk attendance saved successfully");
        }


    }
}
