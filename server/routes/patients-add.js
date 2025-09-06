// @route   POST /api/patients/add
// @desc    Add a new patient
// @access  Private (Doctor only)
router.post('/add', async (req, res) => {
  try {
    const {
      firstName, lastName, email, phone, dateOfBirth,
      gender, address, emergencyContact, emergencyPhone,
      medicalHistory, currentMedications, allergies, primaryCondition
    } = req.body;

    // Check if patient already exists with this email
    let patientUser = await User.findOne({ email });
    let newUser = false;

    // If no user exists, create one with patient role
    if (!patientUser) {
      // Generate a secure random password - patient will need to reset it
      const tempPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).toUpperCase().slice(-2) + Math.random().toString(36).slice(-2) + '!';
      
      patientUser = new User({
        firstName,
        lastName,
        email,
        password: tempPassword, // This will be hashed by the pre-save hook in User model
        role: 'patient',
        phone,
        dateOfBirth
      });

      patientUser.patientId = patientUser.generatePatientId();
      await patientUser.save();
      
      newUser = true;
      
      // TODO: Send email to patient with temp password and instructions to reset
    }

    // Ensure the user is a patient
    if (patientUser.role !== 'patient') {
      return res.status(400).json({
        success: false,
        message: 'Email is already registered as a non-patient user'
      });
    }

    // Create new patient record (simplified for now, without doctor association)
    const patient = new Patient({
      user: patientUser._id,
      patientId: patientUser.patientId,
      medicalHistory,
      currentMedications,
      allergies,
      primaryCondition,
      emergencyContact: {
        name: emergencyContact,
        phone: emergencyPhone
      },
      address
    });
    
    await patient.save();
    
    logger.info(`New patient added: ${patientUser.patientId}`);

    res.status(201).json({
      success: true,
      message: newUser ? 'Patient created successfully' : 'Patient updated successfully',
      patient: {
        patientId: patient.patientId,
        firstName: patientUser.firstName,
        lastName: patientUser.lastName,
        email: patientUser.email
      }
    });

  } catch (error) {
    logger.error('Error adding patient:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding patient'
    });
  }
});
