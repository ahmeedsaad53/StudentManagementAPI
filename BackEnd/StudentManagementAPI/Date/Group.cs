namespace StudentManagementAPI.Date
{
    public class Group
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public int GradeId { get; set; }
        public Grade Grade { get; set; }
        public string Days { get; set; }
        public List<Student> Students { get; set; }

    }
}
