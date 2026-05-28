namespace StudentManagementAPI.Dto
{
    public class PaymentDTO
    {
        public int Id { get; set; }
        public int StudentId { get; set; }
        public int Month { get; set; }
        public int Amount { get; set; }
        public DateTime? PaidAt { get; set; }


    }
}
