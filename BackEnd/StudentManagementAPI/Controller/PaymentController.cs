using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using StudentManagementAPI.Date;
using StudentManagementAPI.Dto;

namespace StudentManagementAPI.Controller
{
    [Route("api/[controller]")]
    [ApiController]
    public class PaymentController : ControllerBase
    {
        private readonly AppDbContext _Context;
        public PaymentController(AppDbContext Context)
        {
            _Context = Context;
        }
        [HttpPost]
        [Authorize]
        public IActionResult AddPayment(PaymentDTO payment)
        {
            var exists = _Context.Payments.Any(p =>
            p.StudentId == payment.StudentId &&
            p.Month == payment.Month);

            if (exists)
            {
                return BadRequest("Payment already recorded for this month");
            }
            var newPayment = new Payment
            {
                StudentId = payment.StudentId,
                Month = payment.Month,
                Amount = payment.Amount, 
                IsPaid = true,
                PaidAt = DateTime.Now

            };
            _Context.Payments.Add(newPayment);
            _Context.SaveChanges();
            return Ok(newPayment);
        }
        [HttpDelete("{id}")]
        [Authorize]
        public IActionResult DeletePayment(int id)
        {
            var payment = _Context.Payments.FirstOrDefault(p => p.Id == id);
            if (payment == null)
            {
                return NotFound();
            }
            _Context.Payments.Remove(payment);
            _Context.SaveChanges();
            return Ok(payment);
        }
        [HttpGet("{id}")]
        [Authorize]
        public IActionResult GetPayment(int id)
        {
            var payment = _Context.Payments.FirstOrDefault(p => p.Id == id);
            if (payment == null)
            {
                return NotFound();
            }
            return Ok(payment);
        }
        [HttpGet]
        [Authorize]
        public IActionResult GetAllPayments()
        {
            var payments = _Context.Payments
                .Select(p => new PaymentDTO
                {
                    Id = p.Id,
                    StudentId = p.StudentId,
                    Month = p.Month,
                    Amount = p.Amount,
                    PaidAt = p.PaidAt
                })
                .ToList();

            return Ok(payments);
        }





    }









}
