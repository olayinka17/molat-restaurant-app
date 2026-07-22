class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }
  filter() {
    const queryObj = { ...this.queryString };
    const excludedFields = ["sort", "page", "limit", "fields"];
    excludedFields.forEach((el) => delete queryObj[el]);

    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);

    this.query = this.query.find(JSON.parse(queryStr));
    return this;
  }
  sort() {
    //   let sortValue = this.queryString.sort;
    //   if (Array.isArray(sortValue)) {
    //     sortValue = sortValue.join(","); // flatten it
    //   }

    //   if (typeof sortValue === "string") {
    //     const sortBy = sortValue.split(",").join(" ");
    //     this.query = this.query.sort(sortBy);
    //   } else {
    //     this.query = this.query.sort("_id");
    //   }

    //   return this;
    // }

    if (this.queryString.sort) {
      console.log(this.queryString.sort);
      const sortBy = this.queryString.sort.split(",").join(" ");
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort("-price");
    }
    return this;
  }
  limitingFields() {
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(",").join(" ");
      this.query = this.query.select(fields);
    } else {
      this.query = this.query.select("-__v");
    }
    return this;
  }
  paginate() {
    const page = this.queryString.page * 1 || 1;
    const limit = this.queryString.limit * 1 || 100;
    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);
    //  console.log(this.query)

    return this;
  }
}

module.exports = APIFeatures;
