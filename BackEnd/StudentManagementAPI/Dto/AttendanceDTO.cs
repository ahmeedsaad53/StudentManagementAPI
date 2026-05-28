namespace StudentManagementAPI.Dto
{
    public class AttendanceDTO
    {

        public int Id { get; set; }
        public int StudentId { get; set; }
        public DateTime Date { get; set; }
        public bool IsPresent
        {
            get; set;
        }
    }
    
        public class BulkAttendanceDTO
        {
            public int GroupId { get; set; }
            public DateTime Date { get; set; }
            public bool IsPresent { get; set; }
        }

        public class MonthlyAbsenceReportDTO
        {
            public int StudentId { get; set; }
            public string StudentName { get; set; } = "";
            public int TotalAbsentDays { get; set; }
            public List<DateTime> AbsentDates { get; set; } = new();
        }
    }

