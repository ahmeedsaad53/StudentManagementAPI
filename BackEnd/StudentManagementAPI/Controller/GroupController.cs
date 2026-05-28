using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using StudentManagementAPI.Date;
using StudentManagementAPI.Dto;


namespace StudentManagementAPI.Controller
{
    [Route("api/[controller]")]
    [ApiController]
    public class GroupController : ControllerBase
    {
        private readonly AppDbContext _Context;
        public GroupController(AppDbContext Context)
        {
            _Context = Context;
        }
        [HttpPost]
        [Authorize]
        public IActionResult AddGroup(GroupDTO groupDto)
        {
            if (string.IsNullOrEmpty(groupDto.Days))
                return BadRequest("Days is required");

            var days = groupDto.Days.Split(",");

            // ✅ check exactly 2 days
            if (days.Length != 2)
                return BadRequest("Group must have exactly 2 days");

            // ✅ valid days check
            var validDays = new[]
            {
        "Sunday","Monday","Tuesday",
        "Wednesday","Thursday","Friday","Saturday"
    };

            foreach (var day in days)
            {
                if (!validDays.Contains(day.Trim()))
                    return BadRequest($"Invalid day: {day}");
            }

            var group = new Group
            {
                Name = groupDto.Name,
                GradeId = groupDto.GradeId,
                Days = groupDto.Days
            };

            _Context.Groups.Add(group);
            _Context.SaveChanges();

            return Ok(group);
        }
        [HttpPut("{id}")]
        [Authorize]
        public IActionResult UpdateGroup(int id, GroupDTO groupDto)
        {
            var group = _Context.Groups.FirstOrDefault(g => g.Id == id);
            if (group == null)
            {
                return NotFound();
            }
            group.Name = groupDto.Name;
            group.Days = groupDto.Days; 
            group.GradeId = groupDto.GradeId;
            _Context.SaveChanges();
            return Ok(group);
        }

        [HttpDelete("{id}")]
        [Authorize]
        public IActionResult DeleteGroup(int id)
        {
            var group = _Context.Groups.FirstOrDefault(g => g.Id ==id);
            if (group == null)
            {
                return NotFound();
            }
            _Context.Groups.Remove(group);
            _Context.SaveChanges();
            return Ok(group);
        }
        [HttpGet]
        [Authorize]
        public IActionResult GetGroups()
        {
            var groups = _Context.Groups.ToList();
            return Ok(groups);
        }

    }
}
