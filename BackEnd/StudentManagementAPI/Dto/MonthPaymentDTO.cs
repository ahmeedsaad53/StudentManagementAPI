namespace StudentManagementAPI.Dto
{
    public class MonthPaymentDTO
    {

        public int Month { get; set; }

        public bool IsPaid { get; set; }
        public decimal Amount { get; set; }
        public DateTime? PaidAt { get; set; }

    }
}
