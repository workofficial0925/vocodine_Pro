const BookingSummary = ({ data }) => {
  return (
    <table className="summary-table">
      <tbody>
        <tr>
          <td className="label">Guests</td>
          <td>{data.numberOfGuests}</td>
        </tr>
        <tr>
          <td className="label">Date</td>
          <td>{data.bookingDate?.toDateString()}</td>
        </tr>
        <tr>
          <td className="label">Time</td>
          <td>{data.bookingTime}</td>
        </tr>
        <tr>
          <td className="label">Seating</td>
          <td>{data.seatingPreference}</td>
        </tr>
        <tr>
          <td className="label">Cuisine</td>
          <td>{data.cuisinePreference}</td>
        </tr>
        <tr>
          <td className="label">Special Requests</td>
          <td>{data.specialRequests}</td>
        </tr>
      </tbody>
    </table>
  );
};

export default BookingSummary;
