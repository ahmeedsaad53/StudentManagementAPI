namespace StudentManagementAPI.Date
{
    public class Student
    {
        internal string parentphone;

        public int Id { get; set; }
        public string Name { get; set; }
        public string phone { get; set; }
        public string ParentPhone { get; set; }
        public int GradeId { get; set; }
        public int GroupId { get; set; }
        public DateTime JoinDate { get; set; }

        public Grade Grade { get; set; }
        public Group Group { get; set; }
        public ICollection<Attendance> Attendances { get; set; }
        public ICollection<Payment> Payments { get; set; }

    }
}
