import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { FaCalendarAlt, FaClock, FaRupeeSign, FaMapMarkerAlt } from 'react-icons/fa';
import {api} from '../../utils/api';
import toast from 'react-hot-toast';

const CheckoutForm = ({ booking, turf, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) return;

    setProcessing(true);

    try {
      // Create payment intent
      const paymentIntentResponse = await api.post('/payments/create-payment-intent', {
        amount: booking.totalAmount,
        bookingId: booking._id
      });

      const { clientSecret } = paymentIntentResponse.data;

      // Confirm payment
      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
        }
      });

      if (result.error) {
        toast.error(result.error.message);
      } else {
        // Payment successful, confirm booking
        await api.post('/payments/confirm-payment', {
          paymentIntentId: result.paymentIntent.id,
          bookingId: booking._id
        });
        
        toast.success('Payment successful! Booking confirmed.');
        onSuccess();
      }
    } catch (error) {
      toast.error('Payment failed. Please try again.');
      console.error('Payment error:', error);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="payment-form">
      <div className="card-element-container">
        <CardElement
          options={{
            style: {
              base: {
                fontSize: '16px',
                color: '#424770',
                '::placeholder': {
                  color: '#aab7c4',
                },
              },
            },
          }}
        />
      </div>
      
      <button 
        type="submit" 
        disabled={!stripe || processing}
        className="btn btn-primary payment-btn"
      >
        {processing ? 'Processing...' : `Pay ₹${booking.totalAmount}`}
      </button>
    </form>
  );
};

const Booking = () => {
  const { turfId } = useParams();
  const navigate = useNavigate();
  const [turf, setTurf] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [duration, setDuration] = useState(1);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1); // 1: Select slot, 2: Payment

  useEffect(() => {
    fetchTurf();
  }, [turfId]);

  useEffect(() => {
    if (selectedDate) {
      fetchAvailability();
    }
  }, [selectedDate]);

  const fetchTurf = async () => {
    try {
      const response = await api.get(`/turfs/${turfId}`);
      setTurf(response.data.turf);
      
      // Set default date to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setSelectedDate(tomorrow.toISOString().split('T')[0]);
    } catch (error) {
      toast.error('Failed to load turf details');
      navigate('/turfs');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailability = async () => {
    try {
      const response = await api.get(`/turfs/${turfId}/availability?date=${selectedDate}`);
      setAvailability(response.data.availableSlots);
    } catch (error) {
      toast.error('Failed to load availability');
    }
  };

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
  };

  const calculateTotal = () => {
    if (!turf || !selectedSlot) return 0;
    return turf.pricing.hourly * duration;
  };

  const handleBooking = async () => {
    if (!selectedSlot) {
      toast.error('Please select a time slot');
      return;
    }

    try {
      const bookingData = {
        turfId,
        date: selectedDate,
        timeSlot: selectedSlot,
        duration,
        totalAmount: calculateTotal()
      };

      const response = await api.post('/bookings', bookingData);
      setBooking(response.data.booking);
      setStep(2);
      toast.success('Booking created! Please complete payment.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed');
    }
  };

  const handlePaymentSuccess = () => {
    navigate('/my-bookings');
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!turf) {
    return <div className="error">Turf not found</div>;
  }

  return (
    <div className="booking-page">
      <div className="container">
        <div className="booking-header">
          <h1>Book {turf.name}</h1>
          <div className="turf-location">
            <FaMapMarkerAlt />
            <span>{turf.location.address}, {turf.location.city}</span>
          </div>
        </div>

        {step === 1 ? (
          <div className="booking-form">
            <div className="booking-main">
              <div className="date-selection">
                <h3>Select Date</h3>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="date-input"
                />
              </div>

              <div className="time-slots">
                <h3>Available Time Slots</h3>
                <div className="slots-grid">
                  {availability.map((slot, index) => (
                    <button
                      key={index}
                      className={`slot-btn ${selectedSlot?.start === slot.start ? 'selected' : ''}`}
                      onClick={() => handleSlotSelect(slot)}
                      disabled={!slot.available}
                    >
                      <FaClock />
                      {slot.start} - {slot.end}
                    </button>
                  ))}
                </div>
              </div>

              <div className="duration-selection">
                <h3>Duration</h3>
                <select
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value))}
                  className="duration-select"
                >
                  <option value={1}>1 Hour</option>
                  <option value={2}>2 Hours</option>
                  <option value={3}>3 Hours</option>
                  <option value={4}>4 Hours</option>
                </select>
              </div>
            </div>

            <div className="booking-summary">
              <h3>Booking Summary</h3>
              <div className="summary-item">
                <span>Turf:</span>
                <span>{turf.name}</span>
              </div>
              <div className="summary-item">
                <span>Date:</span>
                <span>{new Date(selectedDate).toLocaleDateString()}</span>
              </div>
              {selectedSlot && (
                <div className="summary-item">
                  <span>Time:</span>
                  <span>{selectedSlot.start} - {selectedSlot.end}</span>
                </div>
              )}
              <div className="summary-item">
                <span>Duration:</span>
                <span>{duration} hour(s)</span>
              </div>
              <div className="summary-item">
                <span>Rate:</span>
                <span>₹{turf.pricing.hourly}/hour</span>
              </div>
              <div className="summary-item total">
                <span>Total:</span>
                <span>₹{calculateTotal()}</span>
              </div>
              
              <button 
                className="btn btn-primary book-btn"
                onClick={handleBooking}
                disabled={!selectedSlot}
              >
                Proceed to Payment
              </button>
            </div>
          </div>
        ) : (
          <div className="payment-section">
            <div className="payment-main">
              <h3>Payment Details</h3>
              <div className="booking-details">
                <h4>Booking Summary</h4>
                <div className="detail-item">
                  <FaCalendarAlt />
                  <span>{new Date(selectedDate).toLocaleDateString()}</span>
                </div>
                <div className="detail-item">
                  <FaClock />
                  <span>{selectedSlot.start} - {selectedSlot.end}</span>
                </div>
                <div className="detail-item">
                  <FaRupeeSign />
                  <span>₹{booking.totalAmount}</span>
                </div>
              </div>
              
              <Elements stripe={window.stripe}>
                <CheckoutForm 
                  booking={booking} 
                  turf={turf}
                  onSuccess={handlePaymentSuccess}
                />
              </Elements>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Booking;