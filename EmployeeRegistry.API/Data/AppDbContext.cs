using Microsoft.EntityFrameworkCore;
using EmployeeRegistry.API.Models;

namespace EmployeeRegistry.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<Spouse> Spouses => Set<Spouse>();
    public DbSet<Child> Children => Set<Child>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Employee
        modelBuilder.Entity<Employee>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).IsRequired().HasMaxLength(100);
            e.Property(x => x.NID).IsRequired().HasMaxLength(17);
            e.HasIndex(x => x.NID).IsUnique();
            e.Property(x => x.Phone).IsRequired().HasMaxLength(15);
            e.Property(x => x.Department).IsRequired().HasMaxLength(50);
            e.Property(x => x.BasicSalary).HasColumnType("decimal(18,2)");
        });

        // Spouse (One-to-One)
        modelBuilder.Entity<Spouse>(s =>
        {
            s.HasKey(x => x.Id);
            s.Property(x => x.Name).IsRequired().HasMaxLength(100);
            s.Property(x => x.NID).IsRequired().HasMaxLength(17);
            s.HasIndex(x => x.NID).IsUnique();
            s.HasOne(x => x.Employee)
             .WithOne(x => x.Spouse)
             .HasForeignKey<Spouse>(x => x.EmployeeId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // Child (One-to-Many)
        modelBuilder.Entity<Child>(c =>
        {
            c.HasKey(x => x.Id);
            c.Property(x => x.Name).IsRequired().HasMaxLength(100);
            c.Property(x => x.DateOfBirth).IsRequired();
            c.HasOne(x => x.Employee)
             .WithMany(x => x.Children)
             .HasForeignKey(x => x.EmployeeId)
             .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
