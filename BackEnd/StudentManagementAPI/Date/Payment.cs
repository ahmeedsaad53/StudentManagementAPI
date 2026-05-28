namespace StudentManagementAPI.Date
{
    public class Payment
    {
        public int Id { get; set; }
        public int StudentId { get; set; }
        public int Month { get; set; }
        public int Amount { get; set; }
        public bool IsPaid { get; set; } = false;  
        public DateTime? PaidAt { get; set; }
        public Student Student   { get; set; }
    }
}
