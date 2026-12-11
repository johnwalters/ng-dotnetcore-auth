using Microsoft.AspNetCore.Hosting;
using System.Text.Json;
using System.Collections.Generic;
using System.IO;
using TokenAuthWebApiCore.Server.Models;

namespace TokenAuthWebApiCore.Server.Repository
{
    public class ProductRepository
    {
        private readonly IWebHostEnvironment _env;

        public ProductRepository(IWebHostEnvironment env)
        {
            _env = env;
        }

        internal List<Product> GetAll()
        {
            var webRoot = _env.WebRootPath;
            var filePath = Path.Combine(webRoot, "App_Data/product.json");
            var json = File.ReadAllText(filePath);
            var products = JsonSerializer.Deserialize<List<Product>>(json, new JsonSerializerOptions(JsonSerializerDefaults.Web));
            return products;
        }
    }
}