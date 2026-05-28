using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;


namespace StudentManagementAPI.Date
{
    public class AppDbContext:IdentityDbContext<ApplicationUser>
    {
        public DbSet<Student> Students { get; set; }
        public DbSet<Grade> Grades { get; set; }
        public DbSet<Group> Groups { get; set; }
        public DbSet<Attendance> Attendances { get; set; }
        public DbSet<Payment> Payments { get; set; }
        public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
        {
        }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            
            base.OnModelCreating(builder);
           builder.Entity<Grade>().HasMany(s => s.Students).WithOne(g => g.Grade).HasForeignKey(s => s.GradeId).IsRequired().OnDelete(DeleteBehavior.NoAction);
            builder.Entity<Grade>().HasMany(g => g.Groups).WithOne(g => g.Grade).HasForeignKey(g => g.GradeId).IsRequired();
            builder.Entity<Group>().HasMany(s => s.Students).WithOne(g => g.Group).HasForeignKey(s => s.GroupId).IsRequired();
            builder.Entity<Student>().HasMany(k => k.Attendances).WithOne(a => a.Student).HasForeignKey(a => a.StudentId   ).IsRequired().OnDelete(DeleteBehavior.NoAction);
            builder.Entity<Student>().HasMany(b => b.Payments).WithOne(p => p.Student).HasForeignKey(p => p.StudentId);
        }

     }
  

    public class ApplicationUser : IdentityUser
    {
        // يمكنك إضافة خصائص إضافية للمستخدم هنا إذا كنت بحاجة
    }
}
