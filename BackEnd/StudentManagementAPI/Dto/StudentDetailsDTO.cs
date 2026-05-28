namespace StudentManagementAPI.Dto
{
    public class StudentDetailsDTO
    {


      public int Id { get; set; }

     public string Name { get; set; } = "";

     public string Phone { get; set; } = ""; 

    public string ParentPhone { get; set; } = ""; 

    public int GradeId { get; set; } 

    public int GroupId { get; set; }
        public List<AttendanceDTO> Attendance { get; set; } = new();

        public List<MonthPaymentDTO> Payments { get; set; } = new();
        


    }
}
