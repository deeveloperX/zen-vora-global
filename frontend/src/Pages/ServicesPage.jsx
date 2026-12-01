import ServicesCtaBanner from '../Components/ServicesCtaBanner';
import Services from '../Components/Services';
import WhyPartner from '../Components/WhyPartner';

const ServicesPage = () => {
  return (
    <div className="services-page bg-light">
      <ServicesCtaBanner />

      <Services />
      
      <WhyPartner />
    </div>
  );
};

export default ServicesPage;