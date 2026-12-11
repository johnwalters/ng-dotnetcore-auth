using System;
using System.Security.Cryptography;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace TokenAuthWebApiCore.Server.IntegrationTest.Setup
{
    public class TestStartupLocalDb : Startup, IDisposable
    {
        private readonly SqliteConnection connection = new SqliteConnection("Data Source=:memory:");
        public TestStartupLocalDb(IWebHostEnvironment env) : base(env)
        {
            Configuration["JwtSecurityToken:Key"] = Convert.ToBase64String(RandomNumberGenerator.GetBytes(48));
            connection.Open();
        }

        public override void SetUpDataBase(IServiceCollection services) =>
            services.AddDbContext<SecurityContext>(options => options.UseSqlite(connection));

        public override void EnsureDatabaseCreated(SecurityContext dbContext) =>
            dbContext.Database.EnsureCreated();

        public void Dispose() => connection.Dispose();
    }
}
